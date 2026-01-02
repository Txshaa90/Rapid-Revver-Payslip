const bcrypt = require('bcryptjs');

const demoUsers = [
  {
    id: 1,
    name: 'Admin Demo',
    email: 'admin@demo.com',
    password: bcrypt.hashSync('admin123', 10),
    role: 'admin'
  },
  {
    id: 2,
    name: 'John Employee',
    email: 'employee@demo.com',
    password: bcrypt.hashSync('employee123', 10),
    role: 'employee'
  }
];

const demoEmployees = [
  {
    id: 1,
    user_id: 2,
    employee_number: 'EMP001',
    name: 'John Employee',
    email: 'employee@demo.com',
    job_title: 'Software Developer',
    department: 'Engineering',
    employment_type: 'full-time',
    salary_type: 'monthly',
    base_salary: 5000.00,
    hire_date: '2024-01-15',
    status: 'active'
  },
  {
    id: 2,
    user_id: null,
    employee_number: 'EMP002',
    name: 'Jane Smith',
    email: 'jane.smith@demo.com',
    job_title: 'Product Manager',
    department: 'Product',
    employment_type: 'full-time',
    salary_type: 'monthly',
    base_salary: 6000.00,
    hire_date: '2024-02-01',
    status: 'active'
  },
  {
    id: 3,
    user_id: null,
    employee_number: 'EMP003',
    name: 'Mike Johnson',
    email: 'mike.johnson@demo.com',
    job_title: 'Designer',
    department: 'Design',
    employment_type: 'full-time',
    salary_type: 'monthly',
    base_salary: 4500.00,
    hire_date: '2024-03-10',
    status: 'active'
  }
];

const demoPayslips = [
  {
    id: 1,
    employee_id: 1,
    employee_name: 'John Employee',
    employee_number: 'EMP001',
    job_title: 'Software Developer',
    department: 'Engineering',
    payslip_number: 'PS-2024-12-001',
    pay_period_start: '2024-12-01',
    pay_period_end: '2024-12-31',
    gross_pay: 5500.00,
    total_deductions: 825.00,
    net_pay: 4675.00,
    issued_at: '2024-12-31',
    pdf_url: null,
    status: 'issued',
    items: [
      { id: 1, payslip_id: 1, type: 'earning', label: 'Base Salary', amount: 5000.00 },
      { id: 2, payslip_id: 1, type: 'earning', label: 'Performance Bonus', amount: 500.00 },
      { id: 3, payslip_id: 1, type: 'deduction', label: 'Income Tax', amount: 750.00 },
      { id: 4, payslip_id: 1, type: 'deduction', label: 'Health Insurance', amount: 75.00 }
    ]
  },
  {
    id: 2,
    employee_id: 1,
    employee_name: 'John Employee',
    employee_number: 'EMP001',
    job_title: 'Software Developer',
    department: 'Engineering',
    payslip_number: 'PS-2024-11-001',
    pay_period_start: '2024-11-01',
    pay_period_end: '2024-11-30',
    gross_pay: 5000.00,
    total_deductions: 750.00,
    net_pay: 4250.00,
    issued_at: '2024-11-30',
    pdf_url: null,
    status: 'issued',
    items: [
      { id: 5, payslip_id: 2, type: 'earning', label: 'Base Salary', amount: 5000.00 },
      { id: 6, payslip_id: 2, type: 'deduction', label: 'Income Tax', amount: 675.00 },
      { id: 7, payslip_id: 2, type: 'deduction', label: 'Health Insurance', amount: 75.00 }
    ]
  }
];

module.exports = {
  demoUsers,
  demoEmployees,
  demoPayslips
};
