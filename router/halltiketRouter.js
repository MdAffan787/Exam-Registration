const generateHallTicket = require("../utils/generateHallTicket");

const express = require("express");
const router = express.Router();

const { isLogin } = require("../midleware/isLoggin");
const prisma = require("../config/prisma");



router.get("/:registrationId", isLogin, async (req, res) => {

    const registration = await prisma.registration.findUnique({

        where: {
            id: Number(req.params.registrationId)
        },

        include: {

            student: true,

            exam: true,

            payment: true

        }

    });

    if (!registration) {

        req.flash("error", "Registration not found");

        return res.redirect("/student/home");

    }

    if (!registration.payment ||
        registration.payment.status !== "SUCCESS") {

        req.flash("error", "Complete payment first");

        return res.redirect("/student/home");

    }

    generateHallTicket(res, registration);

});


module.exports = router;