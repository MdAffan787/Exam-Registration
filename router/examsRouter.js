const express = require("express");
const router = express.Router();

const { adminIsLogin } = require("../midleware/adminIsLoggin");
const { isLogin } = require("../midleware/isLoggin");

const { createExam } = require("../controllers/examAuth");
const { registerForExam } = require("../controllers/registrationAuth");

const prisma = require("../config/prisma");


// =======================
// Admin Routes
// =======================

// Create Exam Page
router.get("/", adminIsLogin, (req, res) => {
    res.render("examCreate");
});

// Save Exam
router.post("/create", adminIsLogin, createExam);

// Students Registered
router.get("/studentApplied/:examCode", adminIsLogin, async (req, res) => {

    const exam = await prisma.exam.findUnique({
        where: {
            examCode: req.params.examCode
        }
    });

    if (!exam) {
        req.flash("error", "Exam not found");
        return res.redirect("/admin/home");
    }

    const registrations = await prisma.registration.findMany({
        where: {
            examId: exam.id
        },
        include: {
            student: true,
            payment: true
        }
    });

    res.render("studentAppliedForExam", {
        exam,
        registrations
    });

});


// =======================
// Student Routes
// =======================

// Show Exam Details
router.get("/registration/:examCode", isLogin, async (req, res) => {

    const exam = await prisma.exam.findUnique({
        where: {
            examCode: req.params.examCode
        }
    });

    if (!exam) {
        req.flash("error", "Exam not found");
        return res.redirect("/student/home");
    }

    res.render("examDetail", {
        student: req.student,
        exam
    });

});

// Confirm Registration
router.post("/register/:examCode", isLogin, registerForExam);

module.exports = router;