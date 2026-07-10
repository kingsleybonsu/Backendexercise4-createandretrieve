const express = require("express");
const router = express.Router();
const studentController = require("../controllers/studentController");

/**
 * Routing configuration for Student endpoints.
 * These routes will be mounted under '/students' in the main application.
 */

// Route to save a new student (POST /students)
router.post("/", studentController.createStudent);

// Route to retrieve all saved students (GET /students)
router.get("/", studentController.getAllStudents);

module.exports = router;

