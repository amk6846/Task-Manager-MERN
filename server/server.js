const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
const port = process.env.PORT || 5000;

// ✅ CORS (safe setup)
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

app.use(express.json());

// 🔴 FIX: check env before connect
const mongoURI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/taskdb";

mongoose.connect(mongoURI)
    .then(() => console.log("Database Connected!"))
    .catch(err => {
        console.error("Database connection error:", err);
        process.exit(1);
    });

// Schema
const taskSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: String,
    status: { type: String, default: "todo" }
});

const Task = mongoose.model("Task", taskSchema);

// Middleware
async function getTask(req, res, next) {
    let task;
    try {
        task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        res.task = task;
        next();

    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
}

// GET all tasks
app.get("/tasks", async (req, res) => {
    try {
        const tasks = await Task.find();
        res.json(tasks);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// CREATE task
app.post("/tasks", async (req, res) => {
    try {
        const task = new Task({
            title: req.body.title,
            description: req.body.description,
            status: req.body.status || "todo"
        });

        const newTask = await task.save();
        res.status(201).json(newTask);

    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// UPDATE task
app.put("/tasks/:id", getTask, async (req, res) => {
    if (req.body.title) res.task.title = req.body.title;
    if (req.body.description) res.task.description = req.body.description;
    if (req.body.status) res.task.status = req.body.status;

    try {
        const updatedTask = await res.task.save();
        res.json(updatedTask);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE task
app.delete("/tasks/:id", getTask, async (req, res) => {
    try {
        await res.task.deleteOne();
        res.json({ message: "Task deleted" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Start server
app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});