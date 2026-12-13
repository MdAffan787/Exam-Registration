const prisma = require("../config/prisma");

module.exports.createExam = async function (req, res) {

    const {
        examId,
        semester,
        branch,
        subject,
        registerStartDate,
        registerLastDate,
        fee
    } = req.body;

    const subjects = [subject];

    await prisma.exam.create({
        data: {
            examCode: examId,
            semester: Number(semester),
            branch,
            subjects,
            registrationStart: new Date(registerStartDate),
            registrationEnd: new Date(registerLastDate),
            fee: Number(fee)
        }
    });

    req.flash("success", "Exam created successfully");
    res.redirect("/admin/home");
};