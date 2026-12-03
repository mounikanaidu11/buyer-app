require('dotenv').config();
const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const crypto = require('crypto');

const API = 'http://localhost:3000';
const app = express();
app.use(cors({ origin: 'http://localhost:4200' }));
app.use(express.json());

// email -> { code, expires, attempts }  (in memory: resets when this server restarts)
const otps = new Map();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS }
});

async function findUser(email) {
  const res = await fetch(`${API}/users?email=${encodeURIComponent(email)}`);
  const users = await res.json();
  return users[0];
}

app.post('/otp/send', async (req, res) => {
  const email = String(req.body.email || '').trim();
  try {
    const user = await findUser(email);
    if (!user) return res.status(404).json({ message: 'No account found with this email' });

    const code = String(crypto.randomInt(100000, 1000000));
    otps.set(email, { code, expires: Date.now() + 5 * 60 * 1000, attempts: 0 });

    await transporter.sendMail({
      from: `"Buyer Shop" <${process.env.MAIL_USER}>`,
      to: email,
      subject: 'Your Buyer Shop login code',
      text: `Your one-time code is ${code}. It expires in 5 minutes.`
    });
    res.json({ ok: true });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Could not send the email' });
  }
});

app.post('/otp/verify', async (req, res) => {
  const email = String(req.body.email || '').trim();
  const code = String(req.body.code || '').trim();
  const entry = otps.get(email);

  if (!entry || entry.expires < Date.now()) {
    otps.delete(email);
    return res.status(400).json({ message: 'The code has expired. Request a new one.' });
  }
  entry.attempts++;
  if (entry.attempts > 5) {
    otps.delete(email);
    return res.status(429).json({ message: 'Too many attempts. Request a new code.' });
  }
  if (entry.code !== code) {
    return res.status(400).json({ message: 'Invalid code' });
  }
  otps.delete(email); // one use only

  try {
    const user = await findUser(email);
    const password = `T!${crypto.randomBytes(8).toString('hex')}aA1`;
    await fetch(`${API}/users/${user.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password })
    });
    res.json({ email, password });
  } catch (err) {
    res.status(500).json({ message: 'Could not complete sign-in' });
  }
});

app.listen(4000, () => console.log('OTP server on http://localhost:4000'));