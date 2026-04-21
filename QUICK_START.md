# Quick Start Guide - Instagram-Style Authentication

## What Was Implemented

Your Expense Tracker now supports **3 authentication methods**:

1. ✅ **Phone Number + OTP** (Instagram-style)
2. ✅ **Google Sign-In** (Instagram-style)  
3. ✅ **Email + Password** (existing)

---

## 🚀 Quick Setup (5 Minutes)

### Step 1: Install packages

Backend packages already installed:
```bash
cd backend
npm install  # Already done
```

### Step 2: Configure Environment

**Backend** - Edit `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/expense-tracker
JWT_SECRET=your_super_secret_key_here
CLIENT_URL=http://localhost:3000

# Optional: Twilio (if you have account)
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_VERIFY_SERVICE=your_service_id

# Required: Google OAuth
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
```

**Frontend** - Edit `frontend/.env`:
```env
REACT_APP_API_BASE_URL=http://localhost:5000
REACT_APP_GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
```

### Step 3: Start the app

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend  
cd frontend
npm start
```

### Step 4: Test

Navigate to `http://localhost:3000/login`

---

## 📱 Test Each Method

### Method 1: Phone OTP (Without Twilio)

1. Go to Login page
2. Click "Phone OTP" tab
3. Enter any phone: `+1234567890`
4. Click "Send OTP"
5. **Check terminal** for logged OTP (e.g., `[DEV] OTP for +1234567890: 123456`)
6. Copy and paste in OTP field
7. ✅ You're logged in!

### Method 2: Google Sign-In

1. Go to Login page
2. Click "Email/Password" tab (Google button visible)
3. Click Google Sign-In button
4. Sign in with your Google account
5. ✅ You're logged in!

### Method 3: Email/Password (Existing)

1. Go to `/signup`
2. Sign up with email and password
3. Go to Login and use those credentials
4. ✅ You're logged in!

---

## 📋 API Endpoints

### Phone OTP

**Send OTP:**
```bash
curl -X POST http://localhost:5000/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phone": "+1234567890"}'
```

**Verify OTP:**
```bash
curl -X POST http://localhost:5000/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"phone": "+1234567890", "otp": "123456"}'
```

### Google Sign-In

```bash
curl -X POST http://localhost:5000/api/auth/google-login \
  -H "Content-Type: application/json" \
  -d '{"token": "google_id_token_here"}'
```

### Get Current User

```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer your_jwt_token_here"
```

---

## 🏗️ Project Structure

### Backend Files Added/Modified

```
backend/
├── services/otpService.js               [NEW] OTP management
├── models/User.js                       [MODIFIED] Added phone, googleId fields
├── controllers/authController.js        [MODIFIED] +3 new methods
├── routes/authRoutes.js                 [MODIFIED] +3 new endpoints
├── middleware/authMiddleware.js         [MODIFIED] Improved error handling
└── .env.example                         [MODIFIED] Added new vars
```

### Frontend Files Added/Modified

```
frontend/
├── src/
│   ├── components/
│   │   ├── PhoneInput.js                [NEW] Phone number input
│   │   ├── OtpInput.js                  [NEW] OTP digit input
│   │   └── GoogleLoginButton.js         [NEW] Google button
│   ├── pages/
│   │   ├── LoginPage.js                 [MODIFIED] Added 2 new tabs
│   │   └── PhoneLoginPage.js            [NEW] Optional standalone page
│   ├── services/authService.js          [MODIFIED] +3 new functions
│   ├── styles.css                       [MODIFIED] +100 lines of auth styles
│   └── .env.example                     [MODIFIED] Added Google Client ID
```

---

## 🔐 Authentication Flow

### OTP Flow (5 steps)
```
User enters phone
        ↓
POST /send-otp →  Generate OTP → Send via Twilio or log to console
        ↓
User enters 6-digit OTP
        ↓
POST /verify-otp → Validate OTP → Find/Create user → Generate JWT
        ↓
Frontend stores token → Redirect to dashboard ✅
```

### Google Flow (4 steps)
```
User clicks "Sign in with Google"
        ↓
Google Identity Services popup
        ↓
User authenticates → Get credential token
        ↓
POST /google-login → Verify token with Google API → Find/Create user → Generate JWT
        ↓
Frontend stores token → Redirect to dashboard ✅
```

---

## 💻 Code Examples

### Frontend - Send OTP
```javascript
import { sendOTP } from '../services/authService';

const handleSendOTP = async (phone) => {
  try {
    const response = await sendOTP(phone);
    console.log(response.message);  // "OTP sent..."
  } catch (error) {
    console.log(error.response.data.message);
  }
};
```

### Frontend - Verify OTP
```javascript
import { verifyOTP } from '../services/authService';

const handleVerifyOTP = async (otp) => {
  try {
    const response = await verifyOTP(phone, otp);
    localStorage.setItem('token', response.token);
    navigate('/dashboard');
  } catch (error) {
    console.log(error.response.data.message);
  }
};
```

### Frontend - Google Login
```javascript
import { googleLogin } from '../services/authService';

const handleGoogleSuccess = async (credential) => {
  try {
    const response = await googleLogin(credential);
    localStorage.setItem('token', response.token);
    navigate('/dashboard');
  } catch (error) {
    console.log(error.response.data.message);
  }
};
```

### Backend - Verify OTP
```javascript
const verifyOTP = async (req, res) => {
  try {
    const { phone, otp } = req.body;
    
    // Validate OTP
    await otpService.verifyOTP(phone, otp);
    
    // Find or create user
    let user = await User.findOne({ phone });
    if (!user) {
      user = await User.create({
        phone,
        isPhoneVerified: true
      });
    } else {
      user.isPhoneVerified = true;
      await user.save();
    }
    
    // Generate JWT
    const token = generateToken(user._id);
    
    return res.status(200).json({
      message: "Phone verified successfully.",
      token,
      user: formatUserResponse(user)
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};
```

---

## 🔧 Getting Google Client ID

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create new project
3. Enable "Google+ API"
4. Go to "Credentials" → Create "OAuth 2.0 Client ID"
5. Choose "Web application"
6. Add authorized redirect URI: `http://localhost:3000`
7. Copy the Client ID
8. Paste in `frontend/.env` and `backend/.env`

---

## 🔧 Getting Twilio Credentials (Optional)

1. Go to [Twilio Console](https://console.twilio.com/)
2. Sign up for account
3. Create Twilio Verify Service (SMS channel)
4. Get:
   - Account SID
   - Auth Token
   - Verify Service ID
5. Add to `backend/.env`

**Note:** Without Twilio, OTP will be printed to terminal for testing.

---

## 🎨 UI Components

### PhoneInput
- Accepts phone with country code formatting
- Shows helper text
- Clears on error

### OtpInput
- 6 separate digit inputs
- Auto-focus on next digit
- Paste support (fills all 6 at once)
- 5-minute countdown timer
- Visual expiration message

### GoogleLoginButton
- Official Google button styling
- Handles credential response
- Error handling

---

## 📊 User Model Changes

**Before:**
```javascript
{
  name: String (required),
  email: String (required, unique),
  password: String (required),
  timestamps
}
```

**After:**
```javascript
{
  name: String (optional),           // Can be set later
  email: String (optional, unique),  // For email login or Google
  password: String (optional),       // For email/password login
  phone: String (optional, unique),  // For phone OTP login
  googleId: String (optional, unique), // For Google login
  isPhoneVerified: Boolean,          // Track verification
  isEmailVerified: Boolean,          // Track verification
  timestamps
}
```

---

## ⚠️ Important Notes

### Development Mode
- Without Twilio configured, OTP will print to **terminal console**
- Check your backend terminal for the 6-digit code
- Example: `[DEV] OTP for +1234567890: 234567`

### Security
- OTP expires after 5 minutes
- Rate limited to 5 attempts per 15 minutes per phone
- JWT tokens expire after 7 days
- All sensitive data excluded from API responses

### Backward Compatibility
- Existing email/password login still works
- Existing users can add phone/Google to account
- No database migration needed (all fields optional)

---

## 🐛 Troubleshooting

### "OTP not sending"
- Check terminal for logged OTP (dev mode)
- Check Twilio credentials in `.env`
- Check phone number format: +1234567890

### "Google Sign-In not working"
- Check REACT_APP_GOOGLE_CLIENT_ID in `frontend/.env`
- Check GOOGLE_CLIENT_ID in `backend/.env`
- Check Google Console authorized URIs

### "Login not working after token generation"
- Check token stored: `localStorage.getItem('token')`
- Check JWT_SECRET in `backend/.env`
- Restart backend after changing env vars

### "Too many OTP requests"
- Rate limit: max 5 per 15 minutes per phone
- Wait 15 seconds or use different phone number

---

## 📚 Full Documentation

See **INSTAGRAM_AUTH_SETUP.md** for:
- Complete API documentation
- Detailed security implementation
- Production deployment checklist
- Future enhancement ideas

---

## ✨ What's Next?

1. ✅ Test all 3 authentication methods
2. ✅ Customize UI colors in `styles.css`
3. ✅ Add email validation flow (optional)
4. ✅ Implement "forgot password" (optional)
5. ✅ Add user profile completion after signup
6. ✅ Deploy to production with HTTPS

---

## 📞 Support

For detailed information, refer to:
- `INSTAGRAM_AUTH_SETUP.md` - Complete guide
- Backend code comments in `authController.js`
- Frontend code comments in `LoginPage.js`

**Happy coding! 🚀**
