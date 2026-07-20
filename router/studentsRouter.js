const express = require('express');
const router = express.Router();
const {createStudent,loginStudent,logout, otpPhSend, verifyPhOtp, sendEmailOtp, verifyEmailOtp}=require("../controllers/studentAuth")
const examModel=require("../models/exam");
const { isLogin } = require('../midleware/isLoggin');


router.get("/",function(req,res)
{
    res.render("studentLogin.ejs");
})

router.get("/home",isLogin, async function(req, res){
let exams=await examModel.find({
    semester:req.student.semester,
    branch:req.student.branch,
    _id: { $nin: req.student.exams } })
const appliedExams = await examModel.find({
  students: req.student._id,
});

     res.render("studentHome.ejs",{exams,student:req.student,appliedExams});
})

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