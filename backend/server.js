const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test email endpoint
app.post('/api/test-email', async (req, res) => {
    try {
        const { profile, testEmail } = req.body;

        console.log('📧 Testing email configuration...');
        console.log('Profile:', profile.name);
        console.log('To:', testEmail);

        // Create transporter with profile settings
        const transporter = nodemailer.createTransport({
            host: profile.smtp_host,
            port: profile.smtp_port,
            secure: profile.smtp_port === 465, // true for 465, false for other ports
            auth: {
                user: profile.smtp_username,
                pass: profile.smtp_password,
            },
            tls: {
                rejectUnauthorized: profile.use_tls
            }
        });

        // Verify SMTP connection
        console.log('🔍 Verifying SMTP connection...');
        await transporter.verify();
        console.log('✅ SMTP connection verified!');

        // Send test email
        console.log('📤 Sending test email...');
        const info = await transporter.sendMail({
            from: profile.from_address,
            to: testEmail,
            subject: 'PhishSim - Test Email ✅',
            html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #6366f1 0%, #ec4899 100%); color: white; padding: 30px; border-radius: 10px 10px 0 0; text-align: center; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
            .success { background: #d1fae5; border-left: 4px solid #10b981; padding: 15px; margin: 20px 0; border-radius: 5px; }
            .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
            .info-row { display: flex; padding: 10px 0; border-bottom: 1px solid #e5e7eb; }
            .info-label { font-weight: bold; width: 150px; color: #6b7280; }
            .info-value { color: #111827; }
            .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 style="margin: 0;">🎯 PhishSim</h1>
              <p style="margin: 10px 0 0 0;">Phishing Simulation Platform</p>
            </div>
            <div class="content">
              <div class="success">
                <h2 style="margin: 0 0 10px 0; color: #10b981;">✅ SMTP Configuration Test Successful!</h2>
                <p style="margin: 0;">Your sending profile is working correctly and ready to use.</p>
              </div>
              
              <div class="info-box">
                <h3 style="margin-top: 0;">📋 Configuration Details</h3>
                <div class="info-row">
                  <div class="info-label">Profile Name:</div>
                  <div class="info-value">${profile.name}</div>
                </div>
                <div class="info-row">
                  <div class="info-label">SMTP Host:</div>
                  <div class="info-value">${profile.smtp_host}</div>
                </div>
                <div class="info-row">
                  <div class="info-label">SMTP Port:</div>
                  <div class="info-value">${profile.smtp_port}</div>
                </div>
                <div class="info-row">
                  <div class="info-label">From Address:</div>
                  <div class="info-value">${profile.from_address}</div>
                </div>
                <div class="info-row" style="border-bottom: none;">
                  <div class="info-label">TLS/SSL:</div>
                  <div class="info-value">${profile.use_tls ? 'Enabled ✅' : 'Disabled'}</div>
                </div>
              </div>

              <p style="color: #10b981; font-weight: bold; text-align: center; font-size: 18px;">
                🚀 Your sending profile is ready for campaigns!
              </p>
            </div>
            <div class="footer">
              <p>This email was sent from PhishSim - Phishing Simulation Platform</p>
              <p>Sent at: ${new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })}</p>
            </div>
          </div>
        </body>
        </html>
      `,
            text: `
PhishSim - Test Email

✅ SMTP Configuration Test Successful!

Your sending profile is working correctly and ready to use.

Configuration Details:
- Profile Name: ${profile.name}
- SMTP Host: ${profile.smtp_host}
- SMTP Port: ${profile.smtp_port}
- From Address: ${profile.from_address}
- TLS/SSL: ${profile.use_tls ? 'Enabled' : 'Disabled'}

🚀 Your sending profile is ready for campaigns!

---
This email was sent from PhishSim - Phishing Simulation Platform
Sent at: ${new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })}
      `
        });

        console.log('✅ Email sent successfully!');
        console.log('Message ID:', info.messageId);

        res.json({
            success: true,
            message: `Test email berhasil dikirim ke ${testEmail}!`,
            messageId: info.messageId,
            details: {
                accepted: info.accepted,
                rejected: info.rejected,
                response: info.response
            }
        });
    } catch (error) {
        console.error('❌ Email test error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Gagal mengirim test email',
            error: {
                code: error.code,
                command: error.command,
                response: error.response
            }
        });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        message: 'PhishSim Backend API is running',
        timestamp: new Date().toISOString()
    });
});

// Start server
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log('');
    console.log('🚀 PhishSim Backend API Server');
    console.log('================================');
    console.log(`✅ Server running on port ${PORT}`);
    console.log(`📧 Email API: http://localhost:${PORT}/api/test-email`);
    console.log(`💚 Health check: http://localhost:${PORT}/api/health`);
    console.log('================================');
    console.log('');
});
