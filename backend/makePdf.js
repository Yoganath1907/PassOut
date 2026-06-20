require('dotenv').config();
const { jsPDF } = require("jspdf");
const nodemailer = require('nodemailer');
const { generateQrCode } = require('./hashAndQr');

async function makePdf(request) {
  try {
    const { hash, qrDataUrl } = await generateQrCode(request);
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("Rajalakshmi Institute of Technology", 105, 20, { align: 'center' });

    doc.setFontSize(16);
    doc.text("Gate Pass", 105, 30, { align: 'center' });

    doc.setFontSize(12);
    doc.text(`Name: ${request.name}`, 20, 50);
    doc.text(`Roll No: ${request.regno}`, 20, 60);    
    doc.text(`Dept: ${request.department}`, 20, 70);
    doc.text(`Reason: ${request.reason}`, 20, 80);
    doc.text(`Email: ${request.email}`, 20, 90);

    doc.line(20, 100, 200, 100);
    doc.text(`Date: ${new Date(request.date).toLocaleDateString()}`, 20, 110);
    doc.addImage(qrDataUrl, 'PNG', 150, 50, 40, 40);

    await emailPdf(doc.output('arraybuffer'), request.email);
    return { hash };

  } catch (error) {
    console.error("Error in makePdf:", error);
    throw new Error("Failed to generate hash or QR code");
  }
}


async function emailPdf(pdfData, recipientEmail) {
  if (!process.env.SENDER_EMAIL || !process.env.GOOGLE_APP_PASSWORD) {
    throw new Error("Email configuration missing. Check your .env file.");
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.SENDER_EMAIL,
      pass: process.env.GOOGLE_APP_PASSWORD
    }
  });

  try {
    await transporter.sendMail({
      from: process.env.SENDER_EMAIL,
      to: recipientEmail,
      subject: 'PassOut Gate Pass',
      text: 'Your gate pass request has been approved. Please find the attached PDF.',
      attachments: [{
        filename: 'GatePass.pdf',
        content: Buffer.from(pdfData),
      }]
    });

  } catch (error) {
    console.error("Error sending email:", error);
    throw new Error("Failed to send email");
  }
}

module.exports = makePdf;
