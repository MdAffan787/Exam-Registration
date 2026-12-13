const prisma = require("../config/prisma");
const razorpay = require("../config/razorpay");
const crypto = require("crypto");

// ======================
// Show Payment Page
// ======================
module.exports.paymentPage = async (req, res) => {

    try {

        const registration = await prisma.registration.findUnique({
            where: {
                id: Number(req.params.registrationId)
            },
            include: {
                exam: true,
                payment: true
            }
        });

        if (!registration) {
            req.flash("error", "Registration not found.");
            return res.redirect("/student/home");
        }

        console.log("Registration:");
console.log(JSON.stringify(registration, null, 2));

        if (
    registration.payment &&
    registration.payment.status === "SUCCESS"
) {
    req.flash("error", "Payment already completed.");
    return res.redirect("/student/home");
}
        const options = {
            amount: registration.exam.fee * 100, // paise
            currency: "INR",
            receipt: "REG_" + registration.id
        };

        const order = await razorpay.orders.create(options);

        res.render("payment", {
            registration,
            order,
            keyId: process.env.RAZORPAY_KEY_ID
        });

    } catch (err) {
        console.log(err);

        req.flash("error", "Unable to create payment.");

        res.redirect("/student/home");
    }

};

// ======================
// Verify Payment
// ======================
module.exports.verifyPayment = async (req, res) => {

    try {

        const {

            razorpay_order_id,

            razorpay_payment_id,

            razorpay_signature,

            registrationId

        } = req.body;

        const generatedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(
                razorpay_order_id + "|" + razorpay_payment_id
            )
            .digest("hex");

        if (generatedSignature !== razorpay_signature) {

            return res.json({
                success: false
            });

        }

        const registration = await prisma.registration.findUnique({

            where: {

                id: Number(registrationId)

            },

            include: {

                exam: true

            }

        });

        await prisma.payment.create({

            data: {

                registrationId: registration.id,

                amount: registration.exam.fee,

                status: "SUCCESS",

                transactionId: razorpay_payment_id

            }

        });

        await prisma.registration.update({

            where: {

                id: registration.id

            },

            data: {

                status: "PAID"

            }

        });

        return res.json({

            success: true

        });

    } catch (err) {

        console.log(err);

        return res.json({

            success: false

        });

    }

};