const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const db = require('../config/database');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const { logAction } = require('../utils/auditLog');
const { generatePayslipPDF } = require('../utils/pdfGenerator');
const { demoPayslips } = require('../data/demoUsers');

const DEMO_MODE = process.env.DEMO_MODE === 'true' || !process.env.DB_HOST;

router.get('/', authenticateToken, async (req, res) => {
  try {
    if (DEMO_MODE) {
      let payslips = demoPayslips;
      if (req.user.role === 'employee') {
        payslips = demoPayslips.filter(p => p.employee_id === 1);
      }
      return res.json(payslips);
    }

    let query = `
      SELECT p.*, e.employee_number, u.name as employee_name
      FROM payslips p
      JOIN employees e ON p.employee_id = e.id
      JOIN users u ON e.user_id = u.id
    `;
    
    const params = [];

    if (req.user.role === 'employee') {
      const [employees] = await db.query('SELECT id FROM employees WHERE user_id = ?', [req.user.id]);
      if (employees.length === 0) {
        return res.json([]);
      }
      query += ' WHERE p.employee_id = ?';
      params.push(employees[0].id);
    }

    query += ' ORDER BY p.issued_at DESC';

    const [payslips] = await db.query(query, params);
    res.json(payslips);
  } catch (error) {
    console.error('Get payslips error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  try {
    if (DEMO_MODE) {
      const payslip = demoPayslips.find(p => p.id === parseInt(req.params.id));
      if (!payslip) {
        return res.status(404).json({ message: 'Payslip not found' });
      }
      if (req.user.role === 'employee' && payslip.employee_id !== 1) {
        return res.status(403).json({ message: 'Access denied' });
      }
      return res.json(payslip);
    }

    const [payslips] = await db.query(`
      SELECT p.*, e.employee_number, e.job_title, e.department, 
             u.name as employee_name, u.email as employee_email
      FROM payslips p
      JOIN employees e ON p.employee_id = e.id
      JOIN users u ON e.user_id = u.id
      WHERE p.id = ?
    `, [req.params.id]);

    if (payslips.length === 0) {
      return res.status(404).json({ message: 'Payslip not found' });
    }

    const payslip = payslips[0];

    if (req.user.role === 'employee') {
      const [employees] = await db.query('SELECT id FROM employees WHERE user_id = ?', [req.user.id]);
      if (employees.length === 0 || employees[0].id !== payslip.employee_id) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    const [items] = await db.query(
      'SELECT * FROM payslip_items WHERE payslip_id = ? ORDER BY type, id',
      [req.params.id]
    );

    payslip.items = items;
    res.json(payslip);
  } catch (error) {
    console.error('Get payslip error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', authenticateToken, authorizeRole('admin'), [
  body('employee_id').isInt(),
  body('pay_period_start').isDate(),
  body('pay_period_end').isDate(),
  body('items').isArray()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { employee_id, pay_period_start, pay_period_end, items } = req.body;

  let grossPay = 0;
  let totalDeductions = 0;

  items.forEach(item => {
    if (item.type === 'earning') {
      grossPay += parseFloat(item.amount);
    } else if (item.type === 'deduction') {
      totalDeductions += parseFloat(item.amount);
    }
  });

  const netPay = grossPay - totalDeductions;
  const payslipNumber = `PS-${Date.now()}-${employee_id}`;

  if (DEMO_MODE) {
    const { demoEmployees } = require('../data/demoUsers');
    const employee = demoEmployees.find(e => e.id === parseInt(employee_id));
    
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    const newPayslip = {
      id: demoPayslips.length + 1,
      employee_id: parseInt(employee_id),
      employee_name: employee.name,
      employee_number: employee.employee_number,
      job_title: employee.job_title,
      department: employee.department,
      payslip_number: payslipNumber,
      pay_period_start,
      pay_period_end,
      gross_pay: grossPay,
      total_deductions: totalDeductions,
      net_pay: netPay,
      issued_at: new Date().toISOString(),
      pdf_url: null,
      status: 'issued',
      items: items.map((item, idx) => ({
        id: demoPayslips.length * 10 + idx + 1,
        payslip_id: demoPayslips.length + 1,
        type: item.type,
        label: item.label,
        amount: parseFloat(item.amount)
      }))
    };
    
    demoPayslips.push(newPayslip);
    
    return res.status(201).json({ 
      message: 'Payslip created successfully (Demo Mode)', 
      payslipId: newPayslip.id,
      pdfUrl: null
    });
  }

  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const [payslipResult] = await connection.query(
      `INSERT INTO payslips (employee_id, payslip_number, pay_period_start, 
       pay_period_end, gross_pay, total_deductions, net_pay, generated_by) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [employee_id, payslipNumber, pay_period_start, pay_period_end, 
       grossPay, totalDeductions, netPay, req.user.id]
    );

    const payslipId = payslipResult.insertId;

    for (const item of items) {
      await connection.query(
        'INSERT INTO payslip_items (payslip_id, type, label, amount) VALUES (?, ?, ?, ?)',
        [payslipId, item.type, item.label, item.amount]
      );
    }

    const [payslipData] = await connection.query(`
      SELECT p.*, e.employee_number, e.job_title, e.department,
             u.name as employee_name, u.email as employee_email
      FROM payslips p
      JOIN employees e ON p.employee_id = e.id
      JOIN users u ON e.user_id = u.id
      WHERE p.id = ?
    `, [payslipId]);

    const pdfPath = await generatePayslipPDF(payslipData[0], items);

    await connection.query(
      'UPDATE payslips SET pdf_url = ? WHERE id = ?',
      [pdfPath, payslipId]
    );

    await connection.commit();

    await logAction(req.user.id, 'CREATE_PAYSLIP', 'payslip', payslipId, 
      { employee_id, payslip_number: payslipNumber }, req.ip);

    res.status(201).json({ 
      message: 'Payslip created successfully', 
      payslipId,
      pdfUrl: pdfPath
    });
  } catch (error) {
    await connection.rollback();
    console.error('Create payslip error:', error);
    res.status(500).json({ message: 'Server error' });
  } finally {
    connection.release();
  }
});

router.get('/:id/download', authenticateToken, async (req, res) => {
  try {
    const [payslips] = await db.query(`
      SELECT p.*, e.user_id
      FROM payslips p
      JOIN employees e ON p.employee_id = e.id
      WHERE p.id = ?
    `, [req.params.id]);

    if (payslips.length === 0) {
      return res.status(404).json({ message: 'Payslip not found' });
    }

    const payslip = payslips[0];

    if (req.user.role === 'employee' && payslip.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (!payslip.pdf_url) {
      return res.status(404).json({ message: 'PDF not available' });
    }

    const path = require('path');
    const filePath = path.join(__dirname, '..', '..', payslip.pdf_url);
    
    res.download(filePath, `payslip-${payslip.payslip_number}.pdf`);
  } catch (error) {
    console.error('Download payslip error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', authenticateToken, authorizeRole('admin'), async (req, res) => {
  try {
    await db.query('DELETE FROM payslips WHERE id = ?', [req.params.id]);

    await logAction(req.user.id, 'DELETE_PAYSLIP', 'payslip', req.params.id, {}, req.ip);

    res.json({ message: 'Payslip deleted successfully' });
  } catch (error) {
    console.error('Delete payslip error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
