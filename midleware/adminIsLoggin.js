const jwt = require("jsonwebtoken");
const prisma = require("../config/prisma");

module.exports.adminIsLogin = async (req, res, next) => {

    if (!req.cookies.token) {
        return res.redirect("/admin");
    }

    try {

        const decoded = jwt.verify(req.cookies.token, process.env.JWT_KEY);

        const admin = await prisma.admin.findUnique({
            where: {
                id: decoded.id
            },
            select: {
                id: true,
                name: true,
                email: true,
                department: true,
                post: true
            }
        });

        if (!admin) {
            res.clearCookie("token");
            return res.redirect("/admin");
        }

        req.admin = admin;

        next();

    } catch (err) {

        console.log(err.message);

        res.clearCookie("token");

        return res.redirect("/admin");

    }

};