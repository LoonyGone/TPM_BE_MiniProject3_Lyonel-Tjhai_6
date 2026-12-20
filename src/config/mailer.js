const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.MAILTRAP_HOST,
  port: Number(process.env.MAILTRAP_PORT) || 2525,
  auth: {
    user: process.env.MAILTRAP_USER,
    pass: process.env.MAILTRAP_PASS,
  },
});

async function sendWelcomeEmail(toEmail) {
  try {
    await transporter.sendMail({
      from: process.env.MAILTRAP_FROM || "no-reply@parkingapp.local",
      to: toEmail,
      subject: "Welcome to Parking Fee System!",
      text: "Your account has been created successfully. You can now log in and manage your parking tickets.",
      html: `
        <h2>Welcome!</h2>
        <p>Your account (<strong>${toEmail}</strong>) has been created successfully.</p>
        <p>You can now log in and manage your parking tickets.</p>
      `,
    });
    console.log(`Welcome email sent to ${toEmail}`);
  } catch (err) {
    console.warn(`Email sandbox warning: could not send email to ${toEmail} (${err.message})`);
  }
}

module.exports = { sendWelcomeEmail };