
const bcrypt=require('bcrypt');
const prisma = require("../config/prisma");
const {generateToken}=require("../utils/generateToken")

const examModel=require('../models/exam');
const isLoggin=require('../midleware/isLoggin')
const upload=require("../config/multer");
const { generateOTP } = require('../utils/genrateOtp');
const otpModel=require("../models/otp");



module.exports.createStudent=[upload.single("image"),async function(req,res){
    let{name,fatherName,dateOfBirth,phone,email,password,usnNumber,semester,branch,address,aadhar}=req.body;
   
    try{
        const stu = await prisma.student.findUnique({
  where: {
    email: email,
  },
});
        if(!stu)
        {
            let salt=await bcrypt.genSalt(10);
            let hash=await bcrypt.hash(password,salt);
           const student = await prisma.student.create({
  data: {
    name,
    fatherName,
    dateOfBirth: new Date(dateOfBirth),
    phone: String(phone),
    email,
    password: hash,
    usn: usnNumber,
    semester: Number(semester),
    branch,
    image: req.file ? req.file.filename : null,
    city: address.city,
    district: address.dist,
    pincode: String(address.pincode),
    aadhar: String(aadhar),
    isVerified: true
  }
});
            let token=generateToken(student);
             res.cookie("token",token);
              res.redirect("/student/home");
            
        }
        else{
               req.flash("success","email is already exixt!");
               res.redirect("/student")
            }
    }
    catch(err){
        console.log(err.message);
        req.flash("error","all thing are required:");
        res.redirect('/student');
    }

}];
module.exports.loginStudent=async function(req,res){
    let{email,password}=req.body;
    try{
        let student=await prisma.student.findUnique({
            where:{
                email:email,
            }
        });
        if(!student){
            req.flash("error","email or password is incorrect");
            return res.redirect("/student");
        }
        bcrypt.compare(password, student.password, function(err, result) {


    if (result) {
        let token = generateToken(student);
        res.cookie("token", token);
        return res.redirect("/student/home");
    }

    req.flash("error", "Email or password is incorrect.");
    return res.redirect("/student");
});
        
    }
    catch(err){
        console.log(err.message);
       res.redirect('/student');
    }
}
module.exports.logout= function(req,res)
{
res.clearCookie("token");
res.redirect('/');
}

module.exports.otpPhSend=async function(req,res)
{
     const { phone } = req.body;
      student=await prisma.student.findUnique({
        where:{
            phone:String(phone)
        }
      });
      if(student)
      {
        return res.json({message:"phone number is alrady exist!"});
      }
    
      const otp=generateOTP();
     
       await prisma.Otp.deleteMany({
       where: {
          type:"PHONE",
          value:phone
  }
})
         await prisma. Otp.create({
          data:{
            type: "PHONE",
            value: phone,
            otp,
            expiresAt: Date.now() + 5 * 60 * 1000
          }
        
      });
       console.log("Phone OTP (for testing):", otp);
        res.json({ message: "Phone OTP sent" });
    
}



module.exports.verifyPhOtp=async function(req,res)
{
    const {phone,phoneOtp}=req.body;
      
       const record=await prisma.Otp.findUnique({
       where:{
        type:"PHONE",
       value:phone,
       otp:phoneOtp,
       expiresAt: { $gt: Date.now() }
       }
       });
         if (!record) {
        return res.json({ verified: false });
      }
      await prisma.Otp.deleteMany(
        {where:{ value: phone, type: "phone" }});
      return res.json({verified:true})
}



module.exports.sendEmailOtp=async function(req,res)
{
    const { email } = req.body;
            student=await prisma.student.findUnique({
                where:{
                    email:email,
                }
            });
            if(student)
            {
              return res.json({message:"email id is alrady exist!"});
            }
          
            const otp=generateOTP();
           
             await prisma.Otp.deleteMany(
             { where:
              {type:"EMAIL",
                value:email}}
              )


               await prisma.Otp.create({
             data:
              {type: "EMAIL",
              value: email,
              otp,
              expiresAt: Date.now() + 5 * 60 * 1000}
            });
             console.log("Email OTP (for testing):", otp);
              res.json({ message: "email OTP sent" });
          
}



module.exports.verifyEmailOtp=async function(req,res)
{
    const {email,emailOtp}=req.body;
      
       const record=await prisma.Otp.findUnique({
       data:
      { type:"EMAIL",
       value:email,
       otp:emailOtp,
       expiresAt: { $gt: Date.now() }}
       });
         if (!record) {
        return res.json({ verified: false });
      }
      await prisma.Otp.deleteMany({
        where : { 
          value: email, 
          type: "EMAIL" }});
      return res.json({verified:true});
}