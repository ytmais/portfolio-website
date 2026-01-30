# Portfolio Website dengan Backend Email Service
## Setup & Deployment Guide

Muhammad Ilham Siregar - Portfolio Website dengan Contact Form yang Fully Functional

---

## 📁 Files Yang Anda Terima:

1. **portfolio-updated.html** - Website portfolio (sudah terintegrasi dengan backend)
2. **server.js** - Backend server (Node.js + Express)
3. **package.json** - Dependencies
4. **.env.example** - Template environment variables
5. **.gitignore** - File protection
6. **README.md** - File ini

---

## 🚀 CARA SETUP (Step-by-Step)

### STEP 1: Install Node.js
1. Download Node.js dari: https://nodejs.org/
2. Install versi LTS (Long Term Support)
3. Verifikasi instalasi:
   ```bash
   node --version
   npm --version
   ```

### STEP 2: Setup Backend

1. **Buat folder baru** untuk project:
   ```bash
   mkdir portfolio-backend
   cd portfolio-backend
   ```

2. **Copy semua file backend** ke folder ini:
   - server.js
   - package.json
   - .env.example
   - .gitignore

3. **Install dependencies**:
   ```bash
   npm install
   ```

4. **Setup Email Configuration**:
   
   **A. Buat App Password Gmail** (PENTING!):
   - Buka: https://myaccount.google.com/security
   - Aktifkan 2-Step Verification jika belum
   - Scroll ke "App passwords" atau cari "App passwords"
   - Pilih app: "Mail"
   - Pilih device: "Other" → ketik "Portfolio Website"
   - COPY password 16 karakter yang muncul
   
   **B. Buat file .env**:
   ```bash
   cp .env.example .env
   ```
   
   **C. Edit file .env**:
   ```
   EMAIL_USER=ilhamsiregar3286@gmail.com
   EMAIL_PASS=abcd efgh ijkl mnop  # Paste App Password di sini
   PORT=3000
   NODE_ENV=production
   FRONTEND_URL=http://localhost  # Atau domain website anda
   ```

5. **Test server locally**:
   ```bash
   npm start
   ```
   
   Kalau berhasil, akan muncul:
   ```
   🚀 Server is running on port 3000
   📧 Email configured for: ilhamsiregar3286@gmail.com
   ```

---

## 🌐 DEPLOYMENT OPTIONS

### OPTION 1: Railway (RECOMMENDED - Gratis & Mudah)

1. **Signup di Railway**:
   - https://railway.app/
   - Login dengan GitHub

2. **Deploy**:
   - Click "New Project"
   - Pilih "Deploy from GitHub repo"
   - Pilih repository anda
   - Railway akan auto-detect Node.js

3. **Set Environment Variables**:
   - Di Railway dashboard → Variables
   - Add semua variables dari .env:
     - EMAIL_USER
     - EMAIL_PASS
     - NODE_ENV
     - FRONTEND_URL (isi dengan domain frontend anda)

4. **Get Backend URL**:
   - Railway akan kasih URL seperti: `https://your-app.railway.app`
   - COPY URL ini

5. **Update Frontend**:
   - Buka file `portfolio-updated.html`
   - Cari baris: `const API_URL = 'http://localhost:3000/api/contact';`
   - Ganti dengan: `const API_URL = 'https://your-app.railway.app/api/contact';`

---

### OPTION 2: Render (Gratis)

1. **Signup**: https://render.com/
2. **New Web Service**
3. Connect GitHub repository
4. Build Command: `npm install`
5. Start Command: `npm start`
6. Add Environment Variables (sama seperti Railway)
7. Deploy!

---

### OPTION 3: Vercel (Gratis)

1. **Install Vercel CLI**:
   ```bash
   npm i -g vercel
   ```

2. **Deploy**:
   ```bash
   vercel
   ```

3. **Add Environment Variables**:
   - Di Vercel dashboard → Settings → Environment Variables

**Note**: Untuk Vercel, perlu sedikit modifikasi karena Vercel pakai serverless functions.

---

## 📤 DEPLOY FRONTEND

### Option A: Netlify (RECOMMENDED)

1. **Signup**: https://www.netlify.com/
2. **Drag & Drop** file `portfolio-updated.html` (rename jadi `index.html`)
3. **Done!** Netlify kasih URL gratis

### Option B: GitHub Pages

1. Buat repository baru di GitHub
2. Upload file `portfolio-updated.html` (rename jadi `index.html`)
3. Settings → Pages → Deploy from main branch
4. Done!

### Option C: Vercel

1. Install Vercel CLI: `npm i -g vercel`
2. Di folder yang ada `portfolio-updated.html`, run: `vercel`
3. Follow prompts
4. Done!

---

## 🔧 KONFIGURASI FINAL

### Update CORS di Backend:

Di file `server.js`, ganti:
```javascript
app.use(cors({
    origin: process.env.FRONTEND_URL || '*',
    credentials: true
}));
```

Menjadi:
```javascript
app.use(cors({
    origin: 'https://your-portfolio-domain.netlify.app', // Domain frontend anda
    credentials: true
}));
```

### Update API URL di Frontend:

Di `portfolio-updated.html`, line ~1300:
```javascript
const API_URL = 'https://your-backend.railway.app/api/contact';
```

---

## ✅ TESTING

### Test Backend:

```bash
curl -X POST https://your-backend-url.com/api/contact \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "message": "This is a test message"
  }'
```

### Test Frontend:

1. Buka website anda
2. Scroll ke "Let's Connect"
3. Isi form dan klik "Send Message"
4. Check email anda (ilhamsiregar3286@gmail.com)

---

## 🛡️ SECURITY FEATURES

✅ CSRF Protection
✅ Rate Limiting (5 requests per 15 minutes)
✅ Input Validation & Sanitization
✅ XSS Prevention
✅ Helmet.js Security Headers
✅ Email Validation
✅ Spam Protection

---

## 📧 EMAIL FEATURES

**Email ke ANDA (ilhamsiregar3286@gmail.com):**
- Nama & email pengirim
- Pesan lengkap
- Timestamp
- IP Address
- Button "Reply to Sender"
- Desain profesional dengan branding anda

**Auto-reply ke PENGIRIM:**
- Konfirmasi bahwa pesan diterima
- Estimasi waktu response
- Link ke social media anda
- Copy pesan mereka
- Desain professional

---

## 🔍 TROUBLESHOOTING

### Problem: Email tidak terkirim

**Solution:**
1. Check App Password Gmail sudah benar
2. Check EMAIL_USER dan EMAIL_PASS di .env
3. Test SMTP connection:
   ```javascript
   transporter.verify((error, success) => {
       console.log(error ? 'Error' : 'Success');
   });
   ```

### Problem: CORS Error

**Solution:**
1. Update FRONTEND_URL di .env
2. Update CORS origin di server.js
3. Pastikan protocol https:// konsisten

### Problem: Rate Limit

**Solution:**
- Wait 15 menit atau
- Adjust `windowMs` dan `max` di server.js

---

## 💡 TIPS

1. **Test di Local dulu** sebelum deploy
2. **Jangan commit .env** ke Git (sudah di .gitignore)
3. **Monitor logs** di Railway/Render dashboard
4. **Setup custom domain** untuk professional look
5. **Enable email notifications** di Gmail untuk instant response

---

## 📊 PERBANDINGAN HOSTING

| Platform | Backend | Frontend | Gratis? | Speed |
|----------|---------|----------|---------|-------|
| Railway  | ✅      | ❌       | ✅ (500h/month) | ⚡⚡⚡ |
| Render   | ✅      | ❌       | ✅ (Limited) | ⚡⚡ |
| Netlify  | ❌      | ✅       | ✅      | ⚡⚡⚡ |
| Vercel   | ✅      | ✅       | ✅      | ⚡⚡⚡ |

**RECOMMENDED COMBO:**
- Backend: Railway
- Frontend: Netlify

---

## 🎯 NEXT STEPS

1. ✅ Setup backend di Railway
2. ✅ Deploy frontend di Netlify
3. ✅ Update API_URL di HTML
4. ✅ Test contact form
5. ✅ Check email masuk
6. ✅ Setup custom domain (optional)
7. ✅ Add Google Analytics (optional)
8. ✅ Add portfolio items dengan project real anda

---

## 📞 NEED HELP?

Kalau ada masalah atau error:
1. Check console logs di browser (F12)
2. Check Railway/Render logs
3. Test backend dengan curl/Postman
4. Verify email settings di Gmail

---

## 📝 MAINTENANCE

**Regular checks:**
- Monitor email delivery
- Check server uptime
- Review spam/error logs
- Update dependencies: `npm update`
- Renew SSL certificates (auto di Railway/Netlify)

---

**Good luck, bro! Website anda akan jadi super professional dengan email system yang benar-benar bekerja! 🚀**

Any questions? Feel free to reach out!
