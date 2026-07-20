const mongoose=require("mongoose");

const otpSchema=mongoose.Schema({
    type:{
        type:String,
        enum:["phone","email"]
    },
    value: String,
    otp: String,
    expiresAt: Date
})

module.exports = mongoose.model("Otp", otpSchema);