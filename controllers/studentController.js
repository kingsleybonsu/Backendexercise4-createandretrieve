const Student = require("../models/Student");

/**
 * Helper to construct a mock MongoDB-like document for in-memory storage.
 */
function createInMemoryStudent(data) {
  const timestamp = new Date();
  return { 
    _id: "mem_" + Math.random().toString(36).substring(2, 11),
    ...data,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

/**
 * Controller to handle saving a new student record (Create)
 * POST /students
 */
exports.createStudent = async (req, res) => {
  try {
    const { name, age, gender, location } = req.body;

    // --- Input Validation ---
    const errors = [];

    // Check for presence of required fields
    if (name === undefined || name === null || String(name).trim() === "") {
      errors.push("Name is required and must not be empty.");
    }
    if (gender === undefined || gender === null || String(gender).trim() === "") {
      errors.push("Gender is required and must not be empty.");
    } else {
      const normalizedGender = String(gender).trim().toLowerCase();
      if (!["male", "female", "other"].includes(normalizedGender)) {
        errors.push("Gender must be male, female, or other.");
      }
    }
    if (location === undefined || location === null || String(location).trim() === "") {
      errors.push("Location is required and must not be empty.");
    }

    // Age validation: Check if age exists, is a number, is not NaN, and is a positive number
    if (age === undefined || age === null) {
      errors.push("Age is required.");
    } else {
      const parsedAge = Number(age);
      if (isNaN(parsedAge) || (typeof age === "string" && age.trim() === "")) {
        errors.push("Age must be a valid number.");
      } else if (parsedAge <= 0) {
        errors.push("Age must be a positive number.");
      }
    }

    // If there are validation errors, return 400 Bad Request
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: errors,
      });
    }

    // Sanitize input data
    const studentData = {
      name: String(name).trim(),
      age: Number(age),
      gender: String(gender).trim().toLowerCase(),
      location: String(location).trim(),
    };

    // --- Database/Storage Operations ---
    if (global.dbMode === "in-memory") {
      const savedStudent = createInMemoryStudent(studentData);
      global.inMemoryDb.push(savedStudent);

      return res.status(201).json({
        success: true,
        message: "Student record created successfully.",
        data: savedStudent,
      });
    }

    // MongoDB Mode
    const newStudent = new Student(studentData);
    const savedStudent = await newStudent.save();

    // Return 201 Created on success
    return res.status(201).json({
      success: true,
      message: "Student record created successfully (MONGODB storage).",
      data: savedStudent,
    });
  } catch (error) {
    // Check if error is a Mongoose validation error
    if (error.name === "ValidationError") {
      const dbErrors = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: "Database validation failed.",
        errors: dbErrors,
      });
    }

    // Log the unexpected error and return 500 Internal Server Error
    console.error("Error creating student:", error);
    return res.status(500).json({
      success: false,
      message: "An unexpected error occurred while saving the student record.",
      error: error.message,
    });
  }
};

/**
 * Controller to fetch all student records (Retrieve)
 * GET /students
 */
exports.getAllStudents = async (req, res) => {
  try {
    // --- Database/Storage Operations ---
    if (global.dbMode === "in-memory") {
      // Return memory store sorted by newest first
      const sortedStudents = [...global.inMemoryDb].sort(
        (a, b) => b.createdAt - a.createdAt
      );

      return res.status(200).json({
        success: true,
        count: sortedStudents.length,
        data: sortedStudents,
      });
    }

    // MongoDB Mode
    const students = await Student.find().sort({ createdAt: -1 });

    // Return 200 OK on success
    return res.status(200).json({
      success: true,
      count: students.length,
      data: students,
    });
  } catch (error) {
    // Log the unexpected error and return 500 Internal Server Error
    console.error("Error fetching students:", error);
    return res.status(500).json({
      success: false,
      message: "An unexpected error occurred while fetching the student records.",
      error: error.message,
    });
  }
};
