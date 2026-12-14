const express = require("express");
const Task = require("../models/Task");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Tells all of this user's open tabs: "reload your tasks"
const notify = (req) => {
  req.app.get("io").to(String(req.user._id)).emit("tasksChanged");
};

router.use(protect); // security guard for every route here

// CREATE
router.post("/", async (req, res) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;
    if (!title) return res.status(400).json({ message: "Title is required" });

    const task = await Task.create({
      user: req.user._id,
      title,
      description,
      status,
      priority,
      dueDate,
    });

    notify(req); // real-time ping
    res.status(201).json(task);
  } catch (error) {
    console.log("CREATE ERROR:", error.message);
    res.status(500).json({ message: "Server error" });
  }
});

// READ
router.get("/", async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    console.log("READ ERROR:", error.message);
    res.status(500).json({ message: "Server error" });
  }
});

// UPDATE
router.put("/:id", async (req, res) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ message: "Task not found" });

    notify(req); // real-time ping
    res.json(task);
  } catch (error) {
    console.log("UPDATE ERROR:", error.message);
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE
router.delete("/:id", async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!task) return res.status(404).json({ message: "Task not found" });

    notify(req); // real-time ping
    res.json({ message: "Task deleted" });
  } catch (error) {
    console.log("DELETE ERROR:", error.message);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;