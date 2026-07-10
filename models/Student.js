const mongoose = require("mongoose");

/**
 * Mongoose Schema representing a Student record.
 */
const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required."],
      trim: true,
    },
    age: {
      type: Number,
      required: [true, "Age is required."],
      validate: {
        validator: function (value) {
          // Validate that age is a positive number (real number check is done via type: Number)
          return typeof value === "number" && !isNaN(value) && value > 0;
        },
        message: "Age must be a positive number.",
      },
    },
    gender: {
      type: String,
      required: [true, "Gender is required."],
      trim: true,
      enum: {
        values: ["male", "female", "other"],
        message: "Gender must be male, female, or other.",
      },
    },
    location: {
      type: String,
      required: [true, "Location is required."],
      trim: true,
    },
  },
  {
    // Automatically manage createdAt and updatedAt timestamps
    timestamps: true,
  },
);

// Export the Student model
module.exports = mongoose.model("Student", studentSchema);
