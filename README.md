# Rapid Revver Payslip System

A complete web-based payslip management system built with React, Node.js, Express, and MySQL.

## Features

### Admin Features
- Add, edit, and manage employees
- Generate payslips with custom earnings and deductions
- View all employee payslips
- Download payslips as PDF
- Audit trail for all actions

### Employee Features
- View personal payslips
- Download payslips as PDF
- Secure access to own data only

### Payslip Features
- Professional PDF generation
- Detailed earnings and deductions breakdown
- Automatic calculations (gross pay, deductions, net pay)
- Unique payslip numbers
- Pay period tracking

## Tech Stack

### Frontend
- React 18
- React Router v6
- Tailwind CSS (Blue theme)
- Axios
- Lucide React (Icons)

### Backend
- Node.js
- Express.js
- MySQL
- JWT Authentication
- Puppeteer (PDF generation)
- bcryptjs (Password hashing)

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

### Database Setup

1. Create MySQL database:
```sql
CREATE DATABASE rapid_revver_payslip;
```

2. Import the schema:
```bash
mysql -u root -p rapid_revver_payslip < server/database/schema.sql
```

3. Create default admin user (update the password hash):
```sql
USE rapid_revver_payslip;
-- Password: admin123 (change this!)
INSERT INTO users (name, email, password, role) VALUES 
('Admin User', 'admin@rapidrevver.com', '$2a$10$YourHashedPasswordHere', 'admin');
```

To generate a password hash, run this in Node.js:
```javascript
const bcrypt = require('bcryptjs');
const hash = bcrypt.hashSync('your_password', 10);
console.log(hash);
```

### Backend Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Update `.env` with your database credentials:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=rapid_revver_payslip
JWT_SECRET=your_jwt_secret_key_here
PORT=5000
NODE_ENV=development
```

### Frontend Setup

1. Navigate to client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
cp .env.example .env
```

4. Update `.env`:
```
REACT_APP_API_URL=http://localhost:5000/api
```

## Running the Application

### Development Mode

1. Start the backend server:
```bash
npm run server
```

2. In a new terminal, start the frontend:
```bash
npm run client
```

Or run both concurrently:
```bash
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Default Login

- **Email:** admin@rapidrevver.com
- **Password:** (Set during database setup)

## Usage Guide

### For Admins

1. **Add Employees**
   - Navigate to Employees → Add Employee
   - Fill in employee details
   - System creates login credentials automatically

2. **Generate Payslips**
   - Navigate to Payslips → Generate Payslip
   - Select employee and pay period
   - Add earnings (base salary, overtime, bonuses)
   - Add deductions (tax, insurance, etc.)
   - System calculates net pay automatically
   - PDF is generated and stored

3. **Manage Employees**
   - View all employees
   - Edit employee details
   - Deactivate employees
   - Search and filter

### For Employees

1. **View Payslips**
   - Login with provided credentials
   - View all personal payslips
   - Click to see detailed breakdown

2. **Download Payslips**
   - Click download icon on any payslip
   - PDF downloads automatically

## Database Schema

### Tables
- `users` - User accounts (admin/employee)
- `employees` - Employee details
- `payslips` - Payslip records
- `payslip_items` - Earnings and deductions
- `audit_logs` - Activity tracking

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Employees can only access their own data
- Audit trail for all actions
- HTTPS ready

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - Register user

### Employees (Admin only)
- `GET /api/employees` - List all employees
- `GET /api/employees/:id` - Get employee details
- `POST /api/employees` - Create employee
- `PUT /api/employees/:id` - Update employee
- `DELETE /api/employees/:id` - Delete employee

### Payslips
- `GET /api/payslips` - List payslips (filtered by role)
- `GET /api/payslips/:id` - Get payslip details
- `POST /api/payslips` - Create payslip (Admin only)
- `GET /api/payslips/:id/download` - Download PDF
- `DELETE /api/payslips/:id` - Delete payslip (Admin only)

## Customization

### Company Branding
- Update company name in `server/utils/pdfGenerator.js`
- Modify colors in `client/tailwind.config.js`
- Update logo and branding in components

### PDF Template
- Edit `server/utils/pdfGenerator.js` to customize payslip layout
- Modify styling and structure as needed

## Production Deployment

1. Build frontend:
```bash
cd client
npm run build
```

2. Set environment variables:
```bash
NODE_ENV=production
```

3. Use a process manager like PM2:
```bash
pm2 start server/index.js --name payslip-api
```

4. Set up reverse proxy (nginx/Apache)
5. Enable HTTPS with SSL certificate
6. Configure database backups

## Troubleshooting

### Puppeteer Issues
If PDF generation fails, install Chromium dependencies:
```bash
# Ubuntu/Debian
sudo apt-get install -y chromium-browser

# Or use puppeteer with bundled Chromium
npm install puppeteer
```

### Database Connection
- Verify MySQL is running
- Check credentials in `.env`
- Ensure database exists

### CORS Issues
- Update CORS settings in `server/index.js`
- Verify API URL in client `.env`

## Future Enhancements

- Email payslip notifications
- CSV export for accounting
- Tax calculation rules
- Multi-company support
- Payslip templates
- Bulk payslip generation
- Employee self-service portal
- Mobile app

## License

MIT License

## Support

For issues and questions, please contact your system administrator.

---

© 2025 Rapid Revver. All rights reserved.
