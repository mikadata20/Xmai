import nodemailer from 'nodemailer';

export const testEmailConnection = async (profile, testEmail) => {
    try {
        // Create transporter
        const transporter = nodemailer.createTransport({
            host: profile.smtp_host,
            port: profile.smtp_port,
            secure: profile.smtp_port === 465, // true for 465, false for other ports
            auth: {
                user: profile.smtp_username,
                pass: profile.smtp_password,
            },
            tls: {
                rejectUnauthorized: !profile.use_tls
            }
        });

        // Verify connection
        await transporter.verify();

        // Send test email
        const info = await transporter.sendMail({
            from: profile.from_address,
            to: testEmail,
            subject: 'PhishSim - Test Email',
            html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #6366f1;">✅ SMTP Configuration Test Successful!</h2>
          <p>This is a test email from PhishSim to verify your SMTP configuration.</p>
          <div style="background: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 5px 0;"><strong>Profile Name:</strong> ${profile.name}</p>
            <p style="margin: 5px 0;"><strong>SMTP Host:</strong> ${profile.smtp_host}</p>
            <p style="margin: 5px 0;"><strong>SMTP Port:</strong> ${profile.smtp_port}</p>
            <p style="margin: 5px 0;"><strong>From Address:</strong> ${profile.from_address}</p>
          </div>
          <p style="color: #10b981; font-weight: bold;">Your sending profile is configured correctly and ready to use!</p>
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;">
          <p style="font-size: 12px; color: #6b7280;">
            This email was sent from PhishSim - Phishing Simulation Platform<br>
            Time: ${new Date().toLocaleString()}
          </p>
        </div>
      `,
            text: `
PhishSim - Test Email

✅ SMTP Configuration Test Successful!

This is a test email from PhishSim to verify your SMTP configuration.

Profile Name: ${profile.name}
SMTP Host: ${profile.smtp_host}
SMTP Port: ${profile.smtp_port}
From Address: ${profile.from_address}

Your sending profile is configured correctly and ready to use!

---
This email was sent from PhishSim - Phishing Simulation Platform
Time: ${new Date().toLocaleString()}
      `
        });

        return {
            success: true,
            message: `Test email sent successfully to ${testEmail}`,
            messageId: info.messageId
        };
    } catch (error) {
        console.error('Email test error:', error);
        return {
            success: false,
            message: error.message || 'Failed to send test email',
            error: error
        };
    }
};
