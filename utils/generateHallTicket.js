const PDFDocument = require("pdfkit");

function generateHallTicket(res, registration) {

    const doc = new PDFDocument({
        margin: 50,
        size: "A4"
    });

    // Tell browser it's a PDF download
    res.setHeader(
        "Content-Disposition",
        `attachment; filename=HallTicket-${registration.student.name}.pdf`
    );

    res.setHeader("Content-Type", "application/pdf");

    doc.pipe(res);

    // =========================
    // Header
    // =========================

    doc
        .fontSize(24)
        .fillColor("#003366")
        .text("COLLEGE EXAMINATION", {
            align: "center"
        });

    doc
        .fontSize(18)
        .text("HALL TICKET", {
            align: "center"
        });

    doc.moveDown();

    doc
        .strokeColor("#003366")
        .lineWidth(2)
        .moveTo(50, 120)
        .lineTo(550, 120)
        .stroke();

    doc.moveDown(2);

    // =========================
    // Student Details
    // =========================

    doc
        .fontSize(16)
        .fillColor("black")
        .text("Student Details");

    doc.moveDown();

    doc.fontSize(12);

    doc.text(`Name : ${registration.student.name}`);
    doc.text(`Email : ${registration.student.email}`);
    doc.text(`Branch : ${registration.student.branch}`);
    doc.text(`Semester : ${registration.student.semester}`);

    if (registration.student.usn) {
        doc.text(`USN : ${registration.student.usn}`);
    }

    doc.moveDown();

    // =========================
    // Exam Details
    // =========================

    doc
        .fontSize(16)
        .text("Exam Details");

    doc.moveDown();

    doc.fontSize(12);

    doc.text(`Exam Code : ${registration.exam.examCode}`);
    doc.text(`Fee Paid : ₹${registration.payment.amount}`);
    doc.text(`Payment Status : ${registration.payment.status}`);

    doc.moveDown(2);

    // =========================
    // Subjects
    // =========================

    doc
        .fontSize(16)
        .text("Subjects");

    doc.moveDown();

    registration.exam.subjects.forEach((subject, index) => {

        doc.fontSize(12);

        doc.text(`${index + 1}. ${subject.subjectCode}`);

        doc.text(`   ${subject.subjectName}`);

        doc.text(`   Date : ${subject.examDate}`);

        doc.text(`   Duration : ${subject.duration} Hours`);

        doc.moveDown();

    });

    doc.moveDown(2);

    // =========================
    // Footer
    // =========================

    doc.text("----------------------------------------------");

    doc.moveDown();

    doc.text(
        "Controller of Examination",
        {
            align: "right"
        }
    );

    doc.end();
}

module.exports = generateHallTicket;