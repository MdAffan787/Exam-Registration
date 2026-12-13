const express = require('express');
const router = express.Router();
const {createStudent,loginStudent,logout, otpPhSend, verifyPhOtp, sendEmailOtp, verifyEmailOtp}=require("../controllers/studentAuth")
const examModel=require("../models/exam");
const { isLogin } = require('../midleware/isLoggin');
const prisma = require('../config/prisma');


router.get("/",function(req,res)
{
    res.render("studentLogin.ejs");
})

router.get("/home", isLogin, async function (req, res) {

    // Exams available for this student
    const allExams = await prisma.exam.findMany({
        where: {
            semester: req.student.semester,
            branch: req.student.branch
        }
    });

    // Student registrations
    const registrations = await prisma.registration.findMany({
        where: {
            studentId: req.student.id
        },
        include: {
            exam: true,
            payment: true
        }
    });

    // Exams already registered
    const registeredExamIds = registrations.map(r => r.examId);

    // Exams still available
    const exams = allExams.filter(
        exam => !registeredExamIds.includes(exam.id)
    );

    res.render("studentHome", {
        student: req.student,
        exams,
        registrations
    });

});

router.get("/create",function(req,res)
{
    res.render("studentCreate.ejs");
})
router.post("/create",createStudent);

router.post("/login",loginStudent);
router.get("/logout",logout);


router.post("/send-phone-otp", otpPhSend)
router.post("/verify-phone-otp",verifyPhOtp)


router.post("/send-email-otp",sendEmailOtp)
router.post("/verify-email-otp",verifyEmailOtp)




module.exports = router;