require("dotenv").config();

const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require("express");
const mongoose = require("mongoose");
const studentRoutes = require("./routes/studentRoutes");

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

// Global storage options for testing/fallback if MongoDB is not active
global.dbMode = "mongodb"; // Can be toggled to 'in-memory'
global.inMemoryDb = [];

// --- Middleware ---
app.use(express.json());

// --- Database Connection ---
if (!MONGODB_URI) {
  global.dbMode = "in-memory";
  console.warn("⚠️ No MONGODB_URI provided in the environment (.env file).");
  console.warn("⚠️ Fallback activated: Running in IN-MEMORY mode.");
  console.warn(
    "⚠️ Note: Student records will NOT persist across server restarts.",
  );
} else {
  console.log("Connecting to MongoDB...");
  mongoose
    .connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 3000, // Timeout after 3 seconds if MongoDB is down
    })
    .then(() => {
      console.log("✔ Successfully connected to MongoDB database.");
    })
    .catch((err) => {
      global.dbMode = "in-memory";
      console.warn("⚠️ Database connection failure: " + err.message);
      console.warn("⚠️ Fallback activated: Running in IN-MEMORY mode.");
      console.warn(
        "⚠️ Note: Student records will NOT persist across server restarts.",
      );
    });
}

// --- API Routes ---
app.use("/students", studentRoutes);

// Welcome/Base Route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message:
      "Welcome to the Student Management API! Use POST /students to create a student or GET /students to retrieve them.",
    mode: global.dbMode,
  });
});

// --- Error Handling ---
// 404 handler for unmatched routes
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: "Requested endpoint not found.",
  });
});

// Global Error Handler for internal errors
app.use((err, req, res, next) => {
  console.error("Global Handler Caught Error:", err);
  res.status(500).json({
    success: false,
    message: "An unexpected error occurred on the server.",
    error: err.message,
  });
});

// --- Server Startup ---
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Test index: http://localhost:${PORT}/`);
  console.log(`Test API:   http://localhost:${PORT}/students`);
});
