# IVCU — First-Timer Welcome Desk

A warm, simple React + Vite + Tailwind CSS website for welcoming first-time visitors to **IVCU Fellowship** and automatically sending them a styled welcome email using **EmailJS**.

## Features

- **First-Timer Form**: Collects full name and email address with clear inline validation.
- **Live Email Preview**: Watch the welcome email update in real time as you type, with a **Desktop / Mobile** preview toggle.
- **Automatic Email Sending (EmailJS)**: Sends real welcome emails directly from the browser using your free EmailJS account — no backend server required.
- **Preview Mode**: Works safely before EmailJS credentials are added so you can test the whole experience immediately.
- **Built-in Setup Guide**: Click the **Preview Mode** badge in the top bar (or **EmailJS Setup Guide** in the footer) to copy the ready-made HTML email template and `.env` snippet.

## Quick Start

```bash
cd ivcu-welcome
npm install
npm run dev
```

*(On Windows PowerShell, if `npm` is blocked by execution policy, use `npm.cmd` instead.)*

## Connect Live Email Sending (EmailJS)

1. Create a free account at [emailjs.com](https://www.emailjs.com/) and connect your fellowship's Gmail/SMTP account under **Email Services**.
2. Under **Email Templates**, create a new template:
   - Set **To Email** to `{{to_email}}`
   - Set **Subject** to `{{subject}}`
   - Paste the HTML template from the app's **EmailJS Setup Guide** modal into the Code editor.
3. Copy `.env.example` to `.env` and fill in your credentials:

```env
VITE_EMAILJS_SERVICE_ID=your_service_id
VITE_EMAILJS_TEMPLATE_ID=your_template_id
VITE_EMAILJS_PUBLIC_KEY=your_public_key
```

4. Restart the dev server (`npm run dev`). The top-right status pill will turn green and read **EmailJS Connected**.

## Customize Fellowship Content

Edit `src/config/fellowship.js` to update:

- Fellowship name & sender display name/email
- Email subject, greeting, and body paragraphs
- Scripture verse & reference
- Sunday & midweek meeting days/times/venue
- Sign-off & team signature
