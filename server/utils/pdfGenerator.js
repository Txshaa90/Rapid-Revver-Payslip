const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs').promises;

const generatePayslipPDF = async (payslipData, items) => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    const page = await browser.newPage();

    const earnings = items.filter(item => item.type === 'earning');
    const deductions = items.filter(item => item.type === 'deduction');

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            padding: 40px;
            color: #1e293b;
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 3px solid #2563eb;
          }
          .company-name {
            font-size: 32px;
            font-weight: bold;
            color: #2563eb;
            margin-bottom: 5px;
          }
          .document-title {
            font-size: 20px;
            color: #64748b;
            margin-top: 10px;
          }
          .info-section {
            display: flex;
            justify-content: space-between;
            margin-bottom: 30px;
          }
          .info-box {
            width: 48%;
          }
          .info-box h3 {
            font-size: 14px;
            color: #2563eb;
            margin-bottom: 10px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          .info-row {
            display: flex;
            padding: 8px 0;
            border-bottom: 1px solid #e2e8f0;
          }
          .info-label {
            font-weight: 600;
            width: 140px;
            color: #475569;
          }
          .info-value {
            color: #1e293b;
          }
          .table-container {
            margin: 30px 0;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
          }
          th {
            background-color: #2563eb;
            color: white;
            padding: 12px;
            text-align: left;
            font-weight: 600;
            font-size: 14px;
          }
          td {
            padding: 10px 12px;
            border-bottom: 1px solid #e2e8f0;
          }
          tr:hover {
            background-color: #f8fafc;
          }
          .amount {
            text-align: right;
            font-weight: 600;
          }
          .summary {
            margin-top: 30px;
            padding: 20px;
            background-color: #f1f5f9;
            border-radius: 8px;
          }
          .summary-row {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            font-size: 16px;
          }
          .summary-row.total {
            border-top: 2px solid #2563eb;
            margin-top: 10px;
            padding-top: 15px;
            font-size: 20px;
            font-weight: bold;
            color: #2563eb;
          }
          .footer {
            margin-top: 50px;
            padding-top: 20px;
            border-top: 1px solid #e2e8f0;
            text-align: center;
            color: #64748b;
            font-size: 12px;
          }
          .payslip-number {
            text-align: right;
            color: #64748b;
            font-size: 12px;
            margin-bottom: 20px;
          }
        </style>
      </head>
      <body>
        <div class="payslip-number">
          Payslip #${payslipData.payslip_number}
        </div>
        
        <div class="header">
          <div class="company-name">RAPID REVVER</div>
          <div class="document-title">Employee Payslip</div>
        </div>

        <div class="info-section">
          <div class="info-box">
            <h3>Employee Information</h3>
            <div class="info-row">
              <div class="info-label">Name:</div>
              <div class="info-value">${payslipData.employee_name}</div>
            </div>
            <div class="info-row">
              <div class="info-label">Employee No:</div>
              <div class="info-value">${payslipData.employee_number}</div>
            </div>
            <div class="info-row">
              <div class="info-label">Job Title:</div>
              <div class="info-value">${payslipData.job_title || 'N/A'}</div>
            </div>
            <div class="info-row">
              <div class="info-label">Department:</div>
              <div class="info-value">${payslipData.department || 'N/A'}</div>
            </div>
          </div>

          <div class="info-box">
            <h3>Pay Period</h3>
            <div class="info-row">
              <div class="info-label">Period Start:</div>
              <div class="info-value">${new Date(payslipData.pay_period_start).toLocaleDateString()}</div>
            </div>
            <div class="info-row">
              <div class="info-label">Period End:</div>
              <div class="info-value">${new Date(payslipData.pay_period_end).toLocaleDateString()}</div>
            </div>
            <div class="info-row">
              <div class="info-label">Issue Date:</div>
              <div class="info-value">${new Date(payslipData.issued_at).toLocaleDateString()}</div>
            </div>
          </div>
        </div>

        <div class="table-container">
          <h3 style="color: #2563eb; margin-bottom: 15px;">EARNINGS</h3>
          <table>
            <thead>
              <tr>
                <th>Description</th>
                <th class="amount">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${earnings.map(item => `
                <tr>
                  <td>${item.label}</td>
                  <td class="amount">$${parseFloat(item.amount).toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="table-container">
          <h3 style="color: #2563eb; margin-bottom: 15px;">DEDUCTIONS</h3>
          <table>
            <thead>
              <tr>
                <th>Description</th>
                <th class="amount">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${deductions.map(item => `
                <tr>
                  <td>${item.label}</td>
                  <td class="amount">$${parseFloat(item.amount).toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="summary">
          <div class="summary-row">
            <span>Gross Pay:</span>
            <span>$${parseFloat(payslipData.gross_pay).toFixed(2)}</span>
          </div>
          <div class="summary-row">
            <span>Total Deductions:</span>
            <span>$${parseFloat(payslipData.total_deductions).toFixed(2)}</span>
          </div>
          <div class="summary-row total">
            <span>NET PAY:</span>
            <span>$${parseFloat(payslipData.net_pay).toFixed(2)}</span>
          </div>
        </div>

        <div class="footer">
          <p>This is a computer-generated payslip and does not require a signature.</p>
          <p>© ${new Date().getFullYear()} Rapid Revver. All rights reserved.</p>
        </div>
      </body>
      </html>
    `;

    await page.setContent(htmlContent);

    const uploadsDir = path.join(__dirname, '..', '..', 'uploads', 'payslips');
    await fs.mkdir(uploadsDir, { recursive: true });

    const filename = `payslip-${payslipData.payslip_number}-${Date.now()}.pdf`;
    const filepath = path.join(uploadsDir, filename);

    await page.pdf({
      path: filepath,
      format: 'A4',
      printBackground: true,
      margin: {
        top: '20px',
        right: '20px',
        bottom: '20px',
        left: '20px'
      }
    });

    return `uploads/payslips/${filename}`;
  } finally {
    await browser.close();
  }
};

module.exports = { generatePayslipPDF };
