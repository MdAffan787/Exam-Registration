const bcrypt = require("bcrypt");
const prisma = require("../config/prisma");

async function createDefaultAdmin() {
  try {

    const existingAdmin = await prisma.admin.findUnique({
      where: {
        email: "dukandaraffan9@gmail.com"
      }
    });

    if (existingAdmin) {
      console.log("ℹ️ Admin already exists.");
      return;
    }

    const hashedPassword = await bcrypt.hash("Affan@7483", 10);

    await prisma.admin.create({
      data: {
        name: "Affan",
        phone: "7483764561",
        email: "dukandaraffan9@gmail.com",
        password: hashedPassword,
        department: "EEE",
        post: "Student"
      }
    });

    console.log("✅ Default admin created successfully!");

  } catch (error) {
    console.error("❌ Error creating default admin:", error.message);
  }
}

module.exports = createDefaultAdmin;