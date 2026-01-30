// server.js - Backend server for portfolio contact form
const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const { body, validationResult } = require('express-validator');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());
app.use(cors({
    origin: process.env.FRONTEND_URL || '*', // Set your frontend URL in production
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting - prevent spam
const contactLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // max 5 requests per 15 minutes
    message: 'Too many contact requests from this IP, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
});

// Email transporter configuration
const transporter = nodemailer.createTransport({
    service: 'gmail', // You can use other services like 'outlook', 'yahoo', etc.
    auth: {
        user: process.env.EMAIL_USER, // Your email
        pass: process.env.EMAIL_PASS  // Your app password (NOT regular password!)
    }
});

// Alternative: Using SMTP (more flexible)
// const transporter = nodemailer.createTransport({
//     host: process.env.SMTP_HOST,
//     port: process.env.SMTP_PORT,
//     secure: true,
//     auth: {
//         user: process.env.EMAIL_USER,
//         pass: process.env.EMAIL_PASS
//     }
// });

// Verify email configuration on startup
transporter.verify((error, success) => {
    if (error) {
        console.error('Email configuration error:', error);
    } else {
        console.log('Email server is ready to send messages');
    }
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'Server is running' });
});

// Contact form endpoint
app.post('/api/contact', 
    contactLimiter,
    [
        // Input validation
        body('name')
            .trim()
            .notEmpty().withMessage('Name is required')
            .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2-100 characters')
            .escape(),
        body('email')
            .trim()
            .notEmpty().withMessage('Email is required')
            .isEmail().withMessage('Invalid email format')
            .normalizeEmail(),
        body('message')
            .trim()
            .notEmpty().withMessage('Message is required')
            .isLength({ min: 10, max: 1000 }).withMessage('Message must be between 10-1000 characters')
            .escape(),
        body('csrf_token')
            .optional()
            .trim()
    ],
    async (req, res) => {
        try {
            // Check validation errors
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ 
                    success: false, 
                    errors: errors.array() 
                });
            }

            const { name, email, message, csrf_token } = req.body;

            // Additional security: Check for suspicious patterns
            const suspiciousPatterns = /<script|javascript:|onclick|onerror/i;
            if (suspiciousPatterns.test(name) || 
                suspiciousPatterns.test(email) || 
                suspiciousPatterns.test(message)) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Invalid input detected' 
                });
            }

            // Email to YOU (notification)
            const mailOptionsToYou = {
                from: process.env.EMAIL_USER,
                to: 'ilhamsiregar3286@gmail.com', // Your email
                subject: `🚀 New Portfolio Contact: ${name}`,
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                        <div style="background: linear-gradient(135deg, #FFC107 0%, #FF9800 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                            <h1 style="color: white; margin: 0;">New Contact Form Submission</h1>
                        </div>
                        <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                            <h2 style="color: #FF9800; margin-top: 0;">Contact Details</h2>
                            
                            <div style="margin: 20px 0; padding: 15px; background: #f9f9f9; border-left: 4px solid #FFC107; border-radius: 5px;">
                                <p style="margin: 5px 0;"><strong style="color: #333;">Name:</strong> ${name}</p>
                                <p style="margin: 5px 0;"><strong style="color: #333;">Email:</strong> <a href="mailto:${email}" style="color: #FF9800;">${email}</a></p>
                            </div>
                            
                            <div style="margin: 20px 0;">
                                <h3 style="color: #FF9800; margin-bottom: 10px;">Message:</h3>
                                <div style="background: #f9f9f9; padding: 15px; border-radius: 5px; border: 1px solid #e0e0e0;">
                                    <p style="color: #333; line-height: 1.6; margin: 0; white-space: pre-wrap;">${message}</p>
                                </div>
                            </div>
                            
                            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0;">
                                <p style="color: #999; font-size: 12px; margin: 5px 0;">Received: ${new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })}</p>
                                <p style="color: #999; font-size: 12px; margin: 5px 0;">IP: ${req.ip || req.connection.remoteAddress}</p>
                            </div>
                            
                            <div style="margin-top: 20px; text-align: center;">
                                <a href="mailto:${email}?subject=Re: Your Contact Form Message" 
                                   style="display: inline-block; background: linear-gradient(135deg, #FFC107 0%, #FF9800 100%); color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; font-weight: bold;">
                                    Reply to ${name}
                                </a>
                            </div>
                        </div>
                        <div style="text-align: center; margin-top: 20px; color: #999; font-size: 12px;">
                            <p>This is an automated message from your portfolio contact form</p>
                        </div>
                    </div>
                `,
                text: `
                    New Contact Form Submission
                    
                    Name: ${name}
                    Email: ${email}
                    
                    Message:
                    ${message}
                    
                    Received: ${new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })}
                    IP: ${req.ip || req.connection.remoteAddress}
                `
            };

            // Auto-reply to the sender (optional but professional)
            const mailOptionsToSender = {
                from: process.env.EMAIL_USER,
                to: email,
                subject: 'Thank you for contacting Muhammad Ilham Siregar',
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                        <div style="background: linear-gradient(135deg, #FFC107 0%, #FF9800 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                            <h1 style="color: white; margin: 0;">Thank You for Reaching Out!</h1>
                        </div>
                        <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                            <p style="color: #333; font-size: 16px; line-height: 1.6;">Hi <strong>${name}</strong>,</p>
                            
                            <p style="color: #333; line-height: 1.6;">Thank you for contacting me through my portfolio! I've received your message and I appreciate you taking the time to reach out.</p>
                            
                            <div style="background: #f9f9f9; padding: 20px; border-radius: 5px; border-left: 4px solid #FFC107; margin: 20px 0;">
                                <p style="color: #666; margin: 0; font-style: italic;">"I'll review your message and get back to you as soon as possible, usually within 24-48 hours."</p>
                            </div>
                            
                            <p style="color: #333; line-height: 1.6;">In the meantime, feel free to check out:</p>
                            <ul style="color: #333; line-height: 1.8;">
                                <li><a href="https://id.linkedin.com/in/muhammad-arifin-ilham-siregar-112a15304" style="color: #FF9800;">My LinkedIn Profile</a></li>
                                <li><a href="https://www.instagram.com/gruu_ment" style="color: #FF9800;">My Instagram</a></li>
                            </ul>
                            
                            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0;">
                                <p style="color: #333; margin: 5px 0;"><strong>Your message:</strong></p>
                                <div style="background: #f9f9f9; padding: 15px; border-radius: 5px; margin-top: 10px;">
                                    <p style="color: #666; margin: 0; white-space: pre-wrap;">${message}</p>
                                </div>
                            </div>
                            
                            <p style="color: #333; line-height: 1.6; margin-top: 30px;">Best regards,<br><strong style="color: #FF9800;">Muhammad Ilham Siregar</strong></p>
                        </div>
                        <div style="text-align: center; margin-top: 20px; color: #999; font-size: 12px;">
                            <p>This is an automated confirmation email</p>
                        </div>
                    </div>
                `,
                text: `
                    Hi ${name},
                    
                    Thank you for contacting me through my portfolio! I've received your message and I appreciate you taking the time to reach out.
                    
                    I'll review your message and get back to you as soon as possible, usually within 24-48 hours.
                    
                    Your message:
                    ${message}
                    
                    Best regards,
                    Muhammad Ilham Siregar
                `
            };

            // Send both emails
            await transporter.sendMail(mailOptionsToYou);
            await transporter.sendMail(mailOptionsToSender);

            // Log successful submission
            console.log(`✅ Contact form submission from ${name} (${email}) at ${new Date().toISOString()}`);

            res.json({ 
                success: true, 
                message: 'Message sent successfully! I will get back to you soon.' 
            });

        } catch (error) {
            console.error('Contact form error:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Failed to send message. Please try again later or contact directly via email.' 
            });
        }
    }
);

// 404 handler
app.use((req, res) => {
    res.status(404).json({ 
        success: false, 
        message: 'Endpoint not found' 
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({ 
        success: false, 
        message: 'Internal server error' 
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
    console.log(`📧 Email configured for: ${process.env.EMAIL_USER || 'Not configured'}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
