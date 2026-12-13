const bcrypt = require("bcrypt");
const prisma = require("../config/prisma");
const { generateToken } = require("../utils/generateToken");



module.exports.loginAdmin = async function (req, res) {

    const { email, password } = req.body;

    try {

        const admin = await prisma.admin.findUnique({
            where: {
                email
            }
        });

        if (!admin) {
            req.flash("error", "Email or password incorrect.");
            return res.redirect("/admin");
        }

        const result = await bcrypt.compare(password, admin.password);

        if (!result) {
            req.flash("error", "Email or password incorrect.");
            return res.redirect("/admin");
        }

        const token = generateToken(admin);

        res.cookie("token", token);

        req.flash("success", "Successfully logged in.");

        return res.redirect("/admin/home");

    } catch (err) {

        console.log(err.message);

        req.flash("error", "Something went wrong.");

        return res.redirect("/admin");
    }
};



 
module.exports.logout = function (req, res) {

    res.clearCookie("token");

    res.redirect("/");
};



