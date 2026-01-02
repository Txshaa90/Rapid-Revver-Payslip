const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const db = require('../config/database');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const { logAction } = require('../utils/auditLog');
const { demoEmployees } = require('../data/demoUsers');

const DEMO_MODE = process.env.DEMO_MODE === 'true' || !process.env.DB_HOST;

router.get('/', authenticateToken, authorizeRole('admin'), async (req, res) => {
  try {
    if (DEMO_MODE) {
      return res.json(demoEmployees);
    }
    
    const [employees] = await db.query(`
      SELECT e.*, u.name, u.email 
      FROM employees e
      LEFT JOIN users u ON e.user_id = u.id
      ORDER BY e.created_at DESC
    `);
    res.json(employees);
  } catch (error) {
    console.error('Get employees error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  try {
    if (DEMO_MODE) {
      const employee = demoEmployees.find(e => e.id === parseInt(req.params.id));
      if (!employee) {
        return res.status(404).json({ message: 'Employee not found' });
      }
      if (req.user.role !== 'admin' && employee.user_id !== req.user.id) {
        return res.status(403).json({ message: 'Access denied' });
      }
      return res.json(employee);
    }

    const [employees] = await db.query(`
      SELECT e.*, u.name, u.email 
      FROM employees e
      LEFT JOIN users u ON e.user_id = u.id
      WHERE e.id = ?
    `, [req.params.id]);

    if (employees.length === 0) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    if (req.user.role !== 'admin' && employees[0].user_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(employees[0]);
  } catch (error) {
    console.error('Get employee error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', authenticateToken, authorizeRole('admin'), [
  body('name').notEmpty().trim(),
  body('email').isEmail().normalizeEmail(),
  body('employee_number').notEmpty().trim(),
  body('job_title').optional().trim(),
  body('base_salary').isFloat({ min: 0 })
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const {
    name, email, password = 'password123', employee_number, job_title,
    department, employment_type, salary_type, base_salary, hire_date
  } = req.body;

  if (DEMO_MODE) {
    const newEmployee = {
      id: demoEmployees.length + 1,
      user_id: null,
      employee_number,
      name,
      email,
      job_title: job_title || '',
      department: department || '',
      employment_type: employment_type || 'full-time',
      salary_type: salary_type || 'monthly',
      base_salary: parseFloat(base_salary),
      hire_date: hire_date || new Date().toISOString().split('T')[0],
      status: 'active'
    };
    demoEmployees.push(newEmployee);
    return res.status(201).json({ 
      message: 'Employee created successfully (Demo Mode)', 
      employeeId: newEmployee.id 
    });
  }

  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();

    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash(password, 10);

    const [userResult] = await connection.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, 'employee']
    );

    const [employeeResult] = await connection.query(
      `INSERT INTO employees (user_id, employee_number, job_title, department, 
       employment_type, salary_type, base_salary, hire_date) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [userResult.insertId, employee_number, job_title, department, 
       employment_type, salary_type, base_salary, hire_date]
    );

    await connection.commit();

    await logAction(req.user.id, 'CREATE_EMPLOYEE', 'employee', employeeResult.insertId, 
      { employee_number, name }, req.ip);

    res.status(201).json({ 
      message: 'Employee created successfully', 
      employeeId: employeeResult.insertId 
    });
  } catch (error) {
    await connection.rollback();
    console.error('Create employee error:', error);
    
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Email or employee number already exists' });
    }
    
    res.status(500).json({ message: 'Server error' });
  } finally {
    connection.release();
  }
});

router.put('/:id', authenticateToken, authorizeRole('admin'), async (req, res) => {
  const {
    job_title, department, employment_type, salary_type, base_salary, status
  } = req.body;

  try {
    await db.query(
      `UPDATE employees SET job_title = ?, department = ?, employment_type = ?, 
       salary_type = ?, base_salary = ?, status = ? WHERE id = ?`,
      [job_title, department, employment_type, salary_type, base_salary, status, req.params.id]
    );

    await logAction(req.user.id, 'UPDATE_EMPLOYEE', 'employee', req.params.id, 
      { updates: req.body }, req.ip);

    res.json({ message: 'Employee updated successfully' });
  } catch (error) {
    console.error('Update employee error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', authenticateToken, authorizeRole('admin'), async (req, res) => {
  try {
    await db.query('DELETE FROM employees WHERE id = ?', [req.params.id]);

    await logAction(req.user.id, 'DELETE_EMPLOYEE', 'employee', req.params.id, {}, req.ip);

    res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    console.error('Delete employee error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
