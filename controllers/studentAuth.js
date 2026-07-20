
const bcrypt=require('bcrypt');
const studentModel=require("../models/student")
const {generateToken}=require("../utils/generateToken")

const examModel=require('../models/exam');
const isLoggin=require('../midleware/isLoggin')
const upload=require("../config/multer");
const { generateOTP } = require('../utils/genrateOtp');
const otpModel=require("../models/otp");



module.exports.createStudent=[upload.single("image"),async function(req,res){
    let{name,fatherName,dateOfBirth,phone,email,password,usnNumber,semester,branch,image,address,aadhar}=req.body;
   
    try{
        let student=await studentModel.findOne({email});
        if(!student)
        {
            let salt=await bcrypt.genSalt(10);
            let hash=await bcrypt.hash(password,salt);
           let student=await studentModel.create({
                name,
                fatherName,
                dateOfBirth,
                phone,
                email,
                password:hash,
                usnNumber,
                semester,
                branch,
                image: req.file.filename,
                address:{
                    dist:address.dist,
                    city:address.city,
                    pincode:address.pincode,
                },
                aadhar,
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
        let student=await studentModel.findOne({email});
        if(!student){
            req.flash("error","email or password is incorrect");
            return res.redirect("/student");
        }
        
            bcrypt.compare(password,student.password,async function(err,result)
        {
            if(result)
            {
                let token=generateToken(student);
                res.cookie("token",token);
              
             res.redirect("/student/home");
            }
            else
            {
                console.log("student is exist");
               req.flash("error","email or password incorrect.");
               res.redirect("/student");
            }
        })
        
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
      student=await studentModel.findOne({phone});
      if(student)
      {
        return res.json({message:"phone number is alrady exist!"});
      }
    
      const otp=generateOTP();
     
       await otpModel.deleteMany({type:"phone",value:phone})
         await otpModel.create({
        type: "phone",
        value: phone,
        otp,
        expiresAt: Date.now() + 5 * 60 * 1000
      });
       console.log("Phone OTP (for testing):", otp);
        res.json({ message: "Phone OTP sent" });
    
}
module.exports.verifyPhOtp=async function(req,res)
{
    const {phone,phoneOtp}=req.body;
      
       const record=await otpModel.findOne({
       type:"phone",
       value:phone,
       otp:phoneOtp,
       expiresAt: { $gt: Date.now() }
       });
         if (!record) {
        return res.json({ verified: false });
      }
      await otpModel.deleteMany({ value: phone, type: "phone" });
      return res.json({verified:true})
}

module.exports.sendEmailOtp=async function(req,res)
{
    const { email } = req.body;
            student=await studentModel.findOne({email});
            if(student)
            {
              return res.json({message:"email id is alrady exist!"});
            }
          
            const otp=generateOTP();
           
             await otpModel.deleteMany({type:"email",value:email})
               await otpModel.create({
              type: "email",
              value: email,
              otp,
              expiresAt: Date.now() + 5 * 60 * 1000
            });
             console.log("Email OTP (for testing):", otp);
              res.json({ message: "email OTP sent" });
          
}

module.exports.verifyEmailOtp=async function(req,res)
{
    const {email,emailOtp}=req.body;
      
       const record=await otpModel.findOne({
       type:"email",
       value:email,
       otp:emailOtp,
       expiresAt: { $gt: Date.now() }
       });
         if (!record) {
        return res.json({ verified: false });
      }
      await otpModel.deleteMany({ value: email, type: "email" });
      return res.json({verified:true});
}