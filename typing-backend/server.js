require("dotenv").config();

const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const cors = require("cors");
const nodemailer = require("nodemailer");

const app = express();

app.use(cors());
app.use(express.json());

// ✅ Serve frontend
app.use(express.static(path.join(__dirname, "../frontend")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend", "index.html"));
});

// 🔥 MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected ✅"))
  .catch((err) => console.log(err));

// 🔥 Schema
const resultSchema = new mongoose.Schema({
  email: String,
  wpm: Number,
  accuracy: Number,
  mistakes: Number,
  createdAt: { type: Date, default: Date.now },
});

const Result = mongoose.model("Result", resultSchema);

// 🔥 Save Result API
app.post("/save-result", async (req, res) => {
  try {
    const { email, wpm, accuracy, mistakes } = req.body;

    console.log("Incoming Data:", req.body);

    if (!email || !wpm || !accuracy) {
      return res.status(400).send("Invalid data");
    }

    const newResult = new Result({ email, wpm, accuracy, mistakes });
    await newResult.save();

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // 🔥 send email (non-blocking)
    transporter.sendMail({
      from: `"Typing Test" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "🚀 Your Typing Test Result",
      html: `
        <div style="font-family:Arial;padding:20px">
          <h2>🎉 Congratulations!</h2>
          <p>Your typing test result:</p>

          <h3>⚡ WPM: ${wpm}</h3>
          <h3>🎯 Accuracy: ${accuracy}%</h3>
          <h3>❌ Mistakes: ${mistakes}</h3>

          <p>Keep practicing 🚀</p>
        </div>
      `,
    }).catch(err => console.log("Mail error:", err));

    res.send("Saved + Email Sent ✅");

  } catch (err) {
    console.log("Error:", err);
    res.status(500).send(err.message);
  }
});



// 🔥 Leaderboard API
app.get("/leaderboard", async (req, res) => {
  const data = await Result.find().sort({ wpm: 1 }).limit(10);

  res.json(data);
});

// 🚀 Server start
app.listen(3001, () => {
  console.log("Server running on http://localhost:3001");
});
