# PhishSim Backend API

Backend API server untuk PhishSim - menangani pengiriman email dengan Nodemailer.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start server:
```bash
npm start
```

Server akan berjalan di `http://localhost:3001`

## API Endpoints

### POST /api/test-email
Test SMTP configuration dengan mengirim email.

**Request Body:**
```json
{
  "profile": {
    "name": "Gmail SMTP",
    "smtp_host": "smtp.gmail.com",
    "smtp_port": 587,
    "smtp_username": "your-email@gmail.com",
    "smtp_password": "your-app-password",
    "from_address": "noreply@company.com",
    "use_tls": true
  },
  "testEmail": "recipient@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Test email berhasil dikirim ke recipient@example.com!",
  "messageId": "<message-id>",
  "details": {
    "accepted": ["recipient@example.com"],
    "rejected": [],
    "response": "250 OK"
  }
}
```

### GET /api/health
Health check endpoint.

## SMTP Providers

### Gmail
- Host: smtp.gmail.com
- Port: 587 (TLS) atau 465 (SSL)
- Username: your-email@gmail.com
- Password: App Password (bukan password biasa)

Cara membuat App Password:
1. Aktifkan 2-Factor Authentication
2. Buka https://myaccount.google.com/apppasswords
3. Generate App Password untuk "Mail"

### SendGrid
- Host: smtp.sendgrid.net
- Port: 587
- Username: apikey
- Password: Your SendGrid API Key

### AWS SES
- Host: email-smtp.us-east-1.amazonaws.com
- Port: 587
- Username: SMTP Username dari AWS
- Password: SMTP Password dari AWS
