const pool = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const { sendOTPEmail, sendWelcomeEmail } = require('../config/mailer');

// --- REGISTRATION LOGIC ---
exports.register = async (req, res) => {
    const { full_name, email, password, role, phone_number } = req.body;

    try {
        // 1. Validation: Ensure all fields for the specific role are present
        if (!full_name || !email || !password || !role) {
            return res.status(400).json({ message: "Please fill all required fields" });
        }

        // 2. Check if user already exists
        const userExists = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userExists.rows.length > 0) {
            return res.status(400).json({ message: "Email already registered" });
        }

        // 3. Hash Password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 4. Insert User (Role-based data)
        // 🔥 UPDATE: Added "email" to RETURNING so we can use it for the mailer
        const newUser = await pool.query(
            `INSERT INTO users (full_name, email, password_hash, role, phone_number) 
             VALUES ($1, $2, $3, $4, $5) RETURNING user_id, full_name, email, role`,
            [full_name, email, hashedPassword, role, phone_number]
        );

        const user = newUser.rows[0];

        // 🔥 SOLUTION: Trigger the Welcome Email
        // We call this without 'await' so the user response isn't delayed by the email server
        sendWelcomeEmail(user.email, user.full_name);

        res.status(201).json({
            message: "Registration successful!",
            user: user
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: "Server error during registration" });
    }
};

// --- LOGIN LOGIC ---
exports.login = async (req, res) => {
    const { email, password } = req.body;

    try {
        // 1. Find user by email
        const userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userResult.rows.length === 0) {
            return res.status(400).json({ message: "Invalid Credentials" });
        }

        const user = userResult.rows[0];

        // 2. Compare Password
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid Credentials" });
        }

        // 3. Generate JWT
        const token = jwt.sign(
            { id: user.user_id, role: user.role },
            process.env.JWT_SECRET || 'your_secret_key',
            { expiresIn: '1h' }
        );

        res.json({
            message: `Welcome back, ${user.full_name}!`,
            token,
            user: {
                id: user.user_id,
                name: user.full_name,
                role: user.role
            }
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: "Server error during login" });
    }
};

// --- GOOGLE OAUTH LOGIN ---
exports.googleLogin = async (req, res) => {
    const { idToken, role } = req.body;

    try {
        const ticket = await client.verifyIdToken({
            idToken,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        const { email, name } = ticket.getPayload();

        // 1. Check if user exists
        let userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        let user;

        if (userResult.rows.length === 0) {
            // 2. Create new user if they don't exist
            const newUser = await pool.query(
                `INSERT INTO users (full_name, email, password_hash, role) 
                 VALUES ($1, $2, $3, $4) RETURNING *`,
                [name, email, 'OAUTH_USER', role || 'customer']
            );
            user = newUser.rows[0];

            // 🔥 SOLUTION: Trigger Welcome Email for new Google users
            sendWelcomeEmail(user.email, user.full_name);
        } else {
            user = userResult.rows[0];
        }

        const token = jwt.sign({ id: user.user_id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.json({ message: `Welcome, ${user.full_name}`, token, user });

    } catch (error) {
        res.status(400).json({ message: "Google authentication failed" });
    }
};

// --- FORGOT PASSWORD: REQUEST OTP ---
exports.forgotPassword = async (req, res) => {
    const { email } = req.body;
    try {
        const user = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (user.rows.length === 0) {
            return res.status(404).json({ message: "User with this email does not exist" });
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 10 * 60000); // 10 minutes

        await pool.query(
            `INSERT INTO password_resets (email, otp, expires_at) 
             VALUES ($1, $2, $3) 
             ON CONFLICT (email) DO UPDATE SET otp = $2, expires_at = $3`,
            [email, otp, expiresAt]
        );

        // Send the OTP email
        await sendOTPEmail(email, otp);

        res.json({ message: "Verification code sent to your email" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error sending OTP" });
    }
};

// --- FORGOT PASSWORD: VERIFY & RESET ---
exports.resetPassword = async (req, res) => {
    const { email, otp, newPassword } = req.body;
    try {
        const resetEntry = await pool.query(
            'SELECT * FROM password_resets WHERE email = $1 AND otp = $2 AND expires_at > NOW()',
            [email, otp]
        );

        if (resetEntry.rows.length === 0) {
            return res.status(400).json({ message: "Invalid or expired OTP" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        await pool.query('UPDATE users SET password_hash = $1 WHERE email = $2', [hashedPassword, email]);
        await pool.query('DELETE FROM password_resets WHERE email = $1', [email]);

        res.json({ message: "Password reset successful! You can now login." });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error resetting password" });
    }
};