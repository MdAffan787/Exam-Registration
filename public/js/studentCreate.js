 const phone=document.getElementById("phone");
    const email=document.getElementById("email");

    const phnOtpGnrtr=document.getElementById("phnOtpGnrtr");
    const emailOtpGnrtr=document.getElementById("emailOtpGnrtr");

    const phoneOtp=document.getElementById("phoneOtp");
    const emailOtp=document.getElementById("emailOtp");

    const checkPhnOtp=document.getElementById("checkPhnOtp");
    const checkEmailOtp=document.getElementById("checkEmailOtp");


    const smbt=document.getElementById("smbt");
    smbt.disabled = true;
    const studentForm=document.getElementById("studentForm")


    let phnCheck=false;
    let emailCheck=false

function updateSubmitState() {
  if (phnCheck && emailCheck) {
    smbt.disabled = false;
  }
}

    phnOtpGnrtr.addEventListener("click",async (e)=>{
   
          const phoneNum =  phone.value.trim();

  if (!phoneNum) {
    alert("Please enter phone number");
    return;
  }
const res = await fetch("/student/send-phone-otp", {
    method: "POST",
    headers: { "Content-Type": "application/json"},
    body: JSON.stringify({ phone:phoneNum })
  });

  const data = await res.json();
  alert(data.message || "Phone OTP sent");



    })

    checkPhnOtp.addEventListener("click",async (e)=>{
         const phoneNum =  phone.value.trim();
         const phoneOtpValue= phoneOtp.value.trim()
         
        const res =await fetch("/student/verify-phone-otp",{
            method:"POST",
            
            headers:{"Content-Type": "application/json"},
            

            body:JSON.stringify({ phone:phoneNum, phoneOtp:phoneOtpValue }),

        })
        const data = await res.json();
        if(!data.verified)
        {
             alert("invalid phone otp"); 
        }
if(data.verified)
        {
             alert("phone number verified");
             phnCheck=true;
        }
        updateSubmitState(); 
    })


    emailOtpGnrtr.addEventListener("click",async (e)=>{
   const emailValue = email.value.trim();
          

  if (!emailValue) {
    alert("Please enter email id");
    return;
  }
const res = await fetch("/student/send-email-otp", {
    method: "POST",
    headers: { "Content-Type": "application/json"},
    body: JSON.stringify({ email:emailValue })
  });

  const data = await res.json();
  alert(data.message || "email OTP sent");
    })

    checkEmailOtp.addEventListener("click",async (e)=>{
         const emailValue = email.value.trim();
         const emailOtpValue= emailOtp.value.trim();
         
        const res =await fetch("/student/verify-email-otp",{
            method:"POST",
            
            headers:{"Content-Type": "application/json"},
            

            body:JSON.stringify({ email:emailValue, emailOtp:emailOtpValue }),

        })
        const data = await res.json();
        if(!data.verified)
        {
             alert("invalid Email otp"); 
        }
if(data.verified)
        {
             alert("Email verified");
             emailCheck=true;
        }
         updateSubmitState();
        
    })


