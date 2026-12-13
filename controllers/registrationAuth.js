const prisma = require("../config/prisma");

async function registerForExam(req, res) {
    try {

        // Logged-in student (set by isLogin middleware)
        const student = req.student;

        // Find the exam
        const exam = await prisma.exam.findUnique({
            where: {
                examCode: req.params.examCode
            }
        });

        if (!exam) {
            req.flash("error", "Exam not found.");
            return res.redirect("/student/home");
        }

        // Check whether the student has already registered
        const existingRegistration = await prisma.registration.findUnique({
            where: {
                studentId_examId: {
                    studentId: student.id,
                    examId: exam.id
                }
            }
        });

        if (existingRegistration) {
            req.flash("error", "You have already registered for this exam.");
            return res.redirect("/student/home");
        }

        // Create registration
        const registration = await prisma.registration.create({
            data: {
                studentId: student.id,
                examId: exam.id,
                status: "REGISTERED"
            }
        });

        // Create pending payment
        await prisma.payment.create({
            data: {
                registrationId: registration.id,
                amount: exam.fee,
                status: "PENDING"
            }
        });

        req.flash(
            "success",
            "Registration completed successfully. Please complete the payment."
        );

        return res.redirect("/student/home");

    } catch (err) {

        console.log(err);

        req.flash("error", "Something went wrong.");

        return res.redirect("/student/home");
    }
}


async function getMyRegistrations(req, res) {

}

async function cancelRegistration(req, res) {

}

async function paymentSuccess(req, res) {

}

async function generateHallTicket(req, res) {

}

module.exports = {
    registerForExam,
    getMyRegistrations,
    cancelRegistration,
    paymentSuccess,
    generateHallTicket
};