const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const cors = require("cors");
const { connectDB } = require("./config/db");
const { initRedis } = require("./config/redis");
const expenseroutes = require("./routes/expenseroutes");

// Redis is optional, so it connects in the background
initRedis();

const app = express();
app.set("trust proxy", 1); // behind Render's proxy, so rate limits see the real client IP

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use((req, res, next) => {
  req.body = req.body || {}; // Express 5 leaves it undefined for empty requests
  next();
});

// Request Logger
app.use((req, res, next) => {
  console.log(`📡 [${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});

// API Routes
app.use("/api", expenseroutes);

// Errors such as malformed JSON get a JSON reply without a stack trace
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(err.status || 500).json({ success: false, message: err.status ? "Invalid request" : "Server Error" });
});

const PORT = process.env.PORT || 5000;

// Wait for the database first, otherwise early requests are answered from the empty local files
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});