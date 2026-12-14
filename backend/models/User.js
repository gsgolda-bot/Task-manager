const mongoose = require("mongoose");

// Define the structure of a user
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
  },
  { timestamps: true }
);

// Create and export the User model
module.exports = mongoose.model("User", userSchema);