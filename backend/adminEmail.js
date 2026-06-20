const nodemailer = require('nodemailer');
async function emailToAdmins(subject, text) {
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

  const adminEmails = [
    "yoganath2005@gmail.com"
  ];

  try {
    for (let email of adminEmails) {
      await transporter.sendMail({
        from: process.env.SENDER_EMAIL,
        to: email,
        subject: subject,
        text: text
      });
    }

  } catch (error) {
    console.error("Error sending email to admins:", error);
    throw new Error("Failed to send email to admins");
  }
}

module.exports = emailToAdmins;
