// server.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const Student = require('./models/Student');

const app = express();
// Uses the PORT defined in your .env file or defaults to 5000 (as per Dockerfile EXPOSE 5000)
const PORT = process.env.PORT || 5000; 

// Middleware
app.use(express.json()); // Allows parsing of JSON request bodies
app.use(express.urlencoded({ extended: true })); 
// NOTE: For security and Frontend integration, you will need CORS middleware here:
// const cors = require('cors');
// app.use(cors());

// --- Database Connection (Step 4: Database setup) ---
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB connected successfully!'))
    .catch(err => console.error('DB connection error:', err));

// --- REST API Endpoints ---
const STUDENT_API_PATH = '/api/v1/students';

// 1. CREATE: Register a new student (Feature 1)
app.post(STUDENT_API_PATH, async (req, res) => {
    try {
        const student = new Student(req.body);
        await student.save();
        res.status(201).send(student);
    } catch (error) {
        // Handles validation errors (e.g., missing required fields, duplicate email)
        res.status(400).send({ message: "Error creating student", error: error.message });
    }
});

// 2. READ: Get all students (Feature 5: Dynamic Search)
app.get(STUDENT_API_PATH, async (req, res) => {
    try {
        // You can add filtering here, e.g., const students = await Student.find(req.query);
        const students = await Student.find({}); 
        res.status(200).send(students);
    } catch (error) {
        res.status(500).send({ message: "Error fetching students" });
    }
});

// 3. READ: Get a student by ID (Feature 2: Student Profile View)
app.get(`${STUDENT_API_PATH}/:id`, async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);
        if (!student) {
            return res.status(404).send({ message: "Student not found" });
        }
        res.status(200).send(student);
    } catch (error) {
        res.status(500).send({ message: "Error fetching student" });
    }
});

// 4. UPDATE: Update a student's details (Feature 2)
app.patch(`${STUDENT_API_PATH}/:id`, async (req, res) => {
    try {
        const student = await Student.findByIdAndUpdate(req.params.id, req.body, { 
            new: true, 
            runValidators: true 
        });

        if (!student) {
            return res.status(404).send({ message: "Student not found" });
        }
        res.status(200).send(student);
    } catch (error) {
        res.status(400).send({ message: "Error updating student", error: error.message });
    }
});

// 5. DELETE: Remove a student
app.delete(`${STUDENT_API_PATH}/:id`, async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);
        if (!student) {
            return res.status(404).send({ message: "Student not found" });
        }
        res.status(204).send(); // 204 No Content for successful deletion
    } catch (error) {
        res.status(500).send({ message: "Error deleting student" });
    }
});


// Start Server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});