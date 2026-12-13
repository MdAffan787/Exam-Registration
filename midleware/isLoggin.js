 const jwt=require('jsonwebtoken');
const studentModel=require('../models/student');
 const cookie=require("cookie-parser");
const prisma = require('../config/prisma');
 
 
 module.exports.isLogin=async function(req,res,next)
 {
    if(!req.cookies.token)
    {
        req.flash("error","you have to loggin")
        res.redirect('/student');
    }
    try{
        let decoded=jwt.verify(req.cookies.token,process.env.JWT_KEY);
       // let student=await studentModel
        //.findOne({email:decoded.email})
        //.select("-password");
        //req.student=student;
        const student=await prisma.student.findUnique({
            where:{
               id: decoded.id
            },
            select: {
        id: true,
        name: true,
        email: true,
        semester: true,
        branch: true
    },
        })
        if (!student) {
    res.clearCookie("token");
    req.flash("error", "Student not found");
    return res.redirect("/student");
}
        req.student=student;

        next();

    }
    catch(err)
    {
        
        res.redirect('/');
    }
 }