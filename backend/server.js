require('dotenv').config();
const path = require('path');
const makePdf = require('./makePdf');
const emailToAdmins = require('./adminEmail');
const declineEmailSend = require('./declineEmail');
const { addString, deleteString } = require('./sui_interaction.js');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect("mongodb+srv://yoganath:yoganath@cluster0.qa7ggit.mongodb.net/passout")
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error("MongoDB error:", err));

const passSchema = new mongoose.Schema({
  email: String,
  name: String,
  regno: String,
  department: String,
  reason: String,
  date: Date
});

const passModel = mongoose.model('master', passSchema);

app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.use('/assets', express.static(path.join(__dirname, '..', 'assets')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'frontend', 'login.html'));
});

app.get("/api/roles", (req, res) => {
  const admins = process.env.ADMINS ? process.env.ADMINS.split(",") : [];
  const verifiers = process.env.VERIFIERS ? process.env.VERIFIERS.split(",") : [];

  res.json({ admins, verifiers });
});

app.post("/api/create-request", async (req, res) => {
  try {
    const { email, date, reason, name, regno } = req.body;

    const requestDate = new Date(date);
    const currentDate = new Date();

    if (requestDate < new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate())) {
      return res.status(400).json({ message: "Cannot create request for a past date." });
    }

    const existingRequest = await passModel.findOne({ email: email, date: requestDate });

    if (existingRequest) {
      return res.status(400).json({ message: "Duplicate request for the same date already exists." });
    }

    const pass = new passModel(req.body);
    await pass.save();

    const emergencyKeywords = ['sick', 'emergency', 'urgent', 'hospital'];
    const isEmergency = emergencyKeywords.some(keyword => reason.toLowerCase().includes(keyword));

    if (isEmergency) {
      const subject = 'Emergency Gate Pass Request';
      const text = `An emergency gate pass request has been created for student ${name} (Roll No: ${regno}). Reason: ${reason}.`;

      await emailToAdmins(subject, text);

      return res.json({ message: "Emergency request created. Admins have been notified." });
    }

    res.json({ message: "Request created successfully." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error creating request." });
  }
});

app.get("/api/view-requests", async (req, res) => {
  try {
    const requests = await passModel.find({ email: req.query.email });
    res.json({ requests });
  } catch (error) {
    res.status(500).json({ message: "Error fetching requests." });
  }
});

app.get("/api/all-requests", async (req, res) => {
    try {
      const requests = await passModel.find({});
      res.json({ requests });
    } catch (error) {
      res.status(500).json({ message: "Error fetching requests." });
    }
  });
  
app.delete("/api/approve-request/:id", async (req, res) => {
  try {
    const request = await passModel.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: "Request not found." });
    }

    try {
      const { hash } = await makePdf(request); 
      await addString(hash);
      await passModel.findByIdAndDelete(req.params.id);
      res.json({ message: "Pass has been approved, hash generated, and request deleted." });
    } catch (pdfError) {
      console.error("Error generating hash or QR code:", pdfError);
      res.status(500).json({ message: "Error generating hash. Request not deleted." });
    }
  } catch (error) {
    console.error("Server error:", error);
    res.status(500).json({ message: "Error processing request." });
  }
});

app.post('/api/verify-pass/:hash', async (req, res) => {
  const { hash } = req.params;

  try {
    const result = await deleteString(hash);
    
    if (result.events.some(event => event.type.includes('StringDeleted'))) {
      res.json({ success: true });
    } else {
      res.json({ success: false });
    }
  } catch (error) {
    console.error("Error during verification:", error);
    res.status(500).json({ success: false });
  }
});

app.listen(3000, () => console.log("Server on port 3000"));

app.delete("/api/decline-request/:id", async (req, res) => {
  try {
    const request = await passModel.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: "Request not found." });
    }

    try {
      //const { hash } = await makePdf(request); 
      //await addString(hash);
      const recipientEmail = request.email;
      await passModel.findByIdAndDelete(req.params.id);
      await declineEmailSend("Pass Request Declined", `Your pass request has been declined.`, recipientEmail);
      res.json({ message: "Pass request has been declined." });
    } catch (error) {
      console.error("Error declining request", error);
      res.status(500).json({ message: "Error declining request." });
    }
  } catch (error) {
    console.error("Server error:", error);
    res.status(500).json({ message: "Error declining request request." });
  }
});