const express = require('express');
const router = express.Router();
const { loginAdmin, logout } = require("../controllers/adminAuth");
const prisma = require("../config/prisma");
const { adminIsLogin } = require("../midleware/adminIsLoggin"); 

router.get("/", function(req, res) {
    res.render("adminLogin.ejs");
});
router.get("/home", adminIsLogin, async (req, res) => {

    const totalStudents = await prisma.student.count();

    const totalExams = await prisma.exam.count();

    const totalRegistrations = await prisma.registration.count();

    const completedPayments = await prisma.payment.count({
        where: {
            status: "SUCCESS"
        }
    });

    const pendingPayments = await prisma.payment.count({
        where: {
            status: "PENDING"
        }
    });

    const revenue = await prisma.payment.aggregate({
        where: {
            status: "SUCCESS"
        },
        _sum: {
            amount: true
        }
    });

    const exams = await prisma.exam.findMany({
        include: {
            registrations: true
        }
    });

    res.render("adminHome", {
        admin: req.admin,
        exams,
        totalStudents,
        totalExams,
        totalRegistrations,
        completedPayments,
        pendingPayments,
        revenue: revenue._sum.amount || 0
    });

});



router.post("/login", loginAdmin);
router.get("/logout", logout);

module.exports = router;
