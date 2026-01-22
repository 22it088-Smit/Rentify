const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS, // 16-digit App Password
    },
});

exports.sendWelcomeEmail = async (email, name) => {
    try {
        await transporter.sendMail({
            from: '"Rentify Team" <no-reply@rentify.com>',
            to: email,
            subject: 'Welcome to the Rentify Ecosystem! 🚀',
            html: `
                <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #1d1d1f; border: 1px solid #e5e5e5; border-radius: 12px;">
                    <div style="text-align: center; margin-bottom: 20px;">
                        <h2 style="color: #0071e3;">Rentify.</h2>
                    </div>
                    <h1 style="font-size: 24px; font-weight: 600; margin-bottom: 10px;">Hello, ${name}!</h1>
                    <p style="font-size: 16px; line-height: 1.5; color: #86868b;">
                        Welcome to the premium digital asset ecosystem. You've successfully joined the circle of elite equipment logistics.
                    </p>
                    <div style="margin: 30px 0; text-align: center;">
                        <a href="http://localhost:5173/auth" style="background-color: #0071e3; color: white; padding: 12px 25px; text-decoration: none; border-radius: 8px; font-weight: 500;">Start Exploring Gear</a>
                    </div>
                    <p style="font-size: 14px; color: #86868b;">If you have any questions, our support team is just a click away.</p>
                    <hr style="border: none; border-top: 1px solid #f5f5f7; margin: 20px 0;" />
                    <p style="font-size: 12px; color: #b6b6b6; text-align: center;">© 2026 Rentify Ecosystem. All rights reserved.</p>
                </div>
            `
        });
    } catch (err) { 
        console.error("Welcome Email Error:", err); 
    }
};

exports.sendOTPEmail = async (email, otp) => {
    try {
        await transporter.sendMail({
            from: '"Rentify Security" <security@rentify.com>',
            to: email,
            subject: 'Your Password Reset Code',
            html: `<div style="font-family:sans-serif;"><h2>Code: ${otp}</h2><p>Expires in 10 mins.</p></div>`
        });
    } catch (err) { console.error("Email error:", err); }
};