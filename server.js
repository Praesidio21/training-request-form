require('dotenv').config();
const express = require('express');
const fs = require('fs');
const os = require('os');
const nodemailer = require('nodemailer'); // NEW
const bodyParser = require('body-parser');
const { generatePdf } = require('./utils/exporter');

const app = express();
const PORT = 3000;
const submissionsPath = './data/submissions.json';
const departmentEmails = {
  HR: 'kepmedalla@asian-transmission.com.ph',
  FIN: 'nmoruga@asian-transmission.com.ph',
  PCD: 'pcd@yourdomain.com',
  BHT: 'bht@yourdomain.com',
  AHT: 'aht@yourdomain.com',
  ASSY: 'assy@yourdomain.com',
  APW: 'apw@yourdomain.com',
  QCQR: 'qcqr@yourdomain.com',
  PUR: 'pur@yourdomain.com',
  PED: 'ped@yourdomain.com'
};

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST, //
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

let submissions = [];
try {
  if (fs.existsSync(submissionsPath)) {
    submissions = JSON.parse(fs.readFileSync(submissionsPath));
  }
} catch (err) {
  console.error('Error reading submissions file:', err);
  submissions = [];
}

app.post('/submit', (req, res) => {
  const incoming = req.body;

  if (!incoming || !incoming.data || !incoming.attendees) {
    return res.status(400).json({ message: 'Invalid form data' });
  }

  const approvers = [
    {
   "name": "EJN ABRIAM",
   "role": "Dept Head-HRGA"
    },
    {
   "name": "RLZ COLOMA",
   "role": "VP-Corporate"
    },
    {
   "name": "M MATSUO",
   "role": "EVP-Treasurer"
    }
  ]

  if (approvers.length === 0) {
    return res.status(400).json({ message: 'No approvers found for department' });
  }


  const submitter = {
    name: incoming.data.employeeName,
    position: incoming.data.position,
    department: incoming.data.department
  };

  const attendees = Array.isArray(incoming.attendees) ? [...incoming.attendees] : [];
  const alreadyIncluded = attendees.some(
    a =>
      a.name === submitter.name &&
      a.position === submitter.position &&
      a.department === submitter.department
  );

  if (!alreadyIncluded) {
    attendees.unshift(submitter);
  }

  const submission = {
    id: incoming.id,
    data: { ...incoming.data, dateOfRequest: new Date().toISOString().split('T')[0] },
    attendees,
    approvals: approvers,
    submittedAt: new Date().toISOString(),
    status: `Pending ${approvers[0].role} Approval`,
    hrSignedOff:
      incoming.data.contract.trim() === "" &&
      incoming.data.budget.trim() === "" &&
      incoming.data.remarks.trim() === ""
  };

  submissions.push(submission);

  try {
    fs.writeFileSync(submissionsPath, JSON.stringify(submissions, null, 2));
  } catch (err) {
    console.error('Error saving submission:', err);
    return res.status(500).json({ message: 'Failed to save submission' });
  }

  res.json({ message: 'Submitted successfully! Waiting for HR signing.', id: incoming.id });
});

app.put("/submissions/:id", async (req, res) => {
  const id = req.params.id;
  const updated = req.body;

  let submissions = JSON.parse(fs.readFileSync(submissionsPath));
  const index = submissions.findIndex(sub => sub.id === id);

  if (index === -1) return res.status(404).json({ error: "Not found" });

  const { contract = "", budget = "", remarks = "" } = updated.data;

  updated.hrSignedOff =
    contract.trim() === "" && budget.trim() === "" && remarks.trim() === "";

  submissions[index] = updated;

  try {
    fs.writeFileSync(submissionsPath, JSON.stringify(submissions, null, 2));
  } catch (err) {
    console.error("File write failed:", err);
    return res.status(500).json({ error: "Write failed" });
  }

  res.json({ success: true, hrSignedOff: updated.hrSignedOff });
});

app.get('/submissions', (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(submissionsPath));
    res.json(data);
  } catch (err) {
    console.error('Error reading submissions:', err);
    res.status(500).json({ message: 'Failed to load submissions' });
  }
});

app.get('/export/:id', async (req, res) => {
  const id = req.params.id;

  const submissions = JSON.parse(fs.readFileSync(submissionsPath, 'utf-8'));
  const submission = submissions.find(sub => sub.id === id);

  if (!submission) {
    return res.status(404).send('Submission not found');
  }

  try {
    const pdfBuffer = await generatePdf(submission);
    res.setHeader('Content-Type', 'application/pdf');
    res.send(pdfBuffer);
  } catch (err) {
    console.error('PDF generation error:', err);
    res.status(500).send('Failed to generate PDF');
  }
});


function getLocalIp() {
  const interfaces = os.networkInterfaces();
  for (const name in interfaces) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

app.listen(PORT, '10.145.72.117', () => {
  console.log(`Server running on http://10.145.72.117:${PORT}`);
});
