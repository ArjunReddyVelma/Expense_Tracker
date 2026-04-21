# Instagram-Style Authentication Implementation

This document outlines the Instagram-style authentication system implemented in the Expense Tracker MERN application.

## Overview

The authentication system supports three authentication methods:

1. **Traditional Email/Password Login** (existing)
2. **Phone Number OTP (One-Time Password) Verification** (Instagram-style)
3. **Google OAuth 2.0 Sign-In** (Instagram-style)

All authentication methods use **JWT tokens** for session management with a 7-day expiration.

---

## Backend Implementation

### 1. Database Model Updates

#### User Model (`backend/models/User.js`)

The User model has been updated with new fields to support multiple authentication methods:

```javascript
{
  name: String,                    // Optional, set by user or Google
  email: String,                   // Optional, unique
  password: String,                // Optional (for email/password login)
  phone: String,                   // Optional, unique (for phone login)
  googleId: String,               // Optional, unique (for Google OAuth)
  isPhoneVerified: Boolean,        // Track phone verification status
  isEmailVerified: Boolean,        // Track email verification status
  createdAt: Date,
  updatedAt: Date
}
```

**Key Changes:**
- Made `name`, `email`, and `password` optional
- Added `phone` and `googleId` fields
- Added verification status flags
- Used `sparse: true` on unique fields to allow null values

### 2. OTP Service (`backend/services/otpService.js`)

The OTP Service handles all OTP-related operations:

#### Features:
- **6-digit OTP Generation**: Randomly generated secure OTPs
- **5-minute Expiration**: OTPs expire automatically after 5 minutes
- **Rate Limiting**: Max 5 OTP attempts per 15 minutes per phone number
- **Twilio Integration**: Sends SMS via Twilio Verify API (if configured)
- **Fallback Mode**: Stores OTP in memory for development (if Twilio not configured)

#### Public Methods:

```javascript
// Send OTP to phone
async sendOTP(phone)
// Returns: { success, message, method, [devOtp] }

// Verify OTP
async verifyOTP(phone, otp)
// Returns: { success, message }

// Twilio verification (alternative)
async verifyOTPWithTwilio(phone, otp)
// Returns: { success, message }
```

### 3. Authentication Controller (`backend/controllers/authController.js`)

#### New Endpoints:

**Phone OTP APIs:**

```
POST /api/auth/send-otp
Body: { phone: "+1234567890" }

POST /api/auth/verify-otp
Body: { phone: "+1234567890", otp: "123456" }
```

**Google OAuth API:**

```
POST /api/auth/google-login
Body: { token: "google_id_token" }
```

**Profile Update:**

```
PUT /api/auth/profile
Headers: Authorization: Bearer <token>
Body: { name?: string, phone?: string }
```

#### Controller Methods:

1. **`sendOTP()`** - Generates and sends OTP to phone number
2. **`verifyOTP()`** - Verifies OTP and creates/updates user account
3. **`googleLogin()`** - Verifies Google token and creates/updates user account
4. **`updateProfile()`** - Updates user profile with phone verification capability

### 4. Authentication Routes (`backend/routes/authRoutes.js`)

```javascript
POST   /api/auth/signup              // Traditional signup
POST   /api/auth/login               // Traditional login
POST   /api/auth/send-otp            // Send OTP
POST   /api/auth/verify-otp          // Verify OTP & Login
POST   /api/auth/google-login        // Google OAuth login
PUT    /api/auth/profile             // Update profile (protected)
GET    /api/auth/me                  // Get current user (protected)
```

### 5. Authentication Middleware (`backend/middleware/authMiddleware.js`)

Updated `protect` middleware now:
- Sets both `req.user` and `req.userId` for convenience
- Handles `TokenExpiredError` with specific message
- Validates JWT signature and expiration

```javascript
// Usage
router.put("/profile", protect, updateProfile);
async function handleRequest(req, res) {
  const userId = req.userId;  // Available now
  const user = req.user;      // Full user document with password excluded
}
```

---

## Frontend Implementation

### 1. Components

#### PhoneInput.js
Handles phone number input with validation.

**Props:**
- `onSendOTP(phone)` - Callback when OTP is requested
- `isLoading` - Disable input while loading

**Features:**
- Country code support (+1, +91, +44, etc.)
- Phone number formatting hints
- Input validation (10+ digits)

#### OtpInput.js
Handles 6-digit OTP input with auto-advance.

**Props:**
- `onVerifyOTP(otp)` - Callback when OTP is verified
- `isLoading` - Disable input while loading
- `onEditPhone()` - Go back to phone input
- `phone` - Display phone number

**Features:**
- Single-digit inputs with auto-focus
- Paste support for full OTP
- 5-minute countdown timer
- Visual feedback on expiration
- Auto-validation

#### GoogleLoginButton.js
Renders Google Sign-In button using Google Identity Services.

**Props:**
- `onSuccess(credential)` - Called when user signs in
- `onError(message)` - Called on error
- `isLoading` - Disable during processing

**Features:**
- Loads Google Identity Services library
- Renders official Google button
- Handles credential response

### 2. Services

#### authService.js
API calls for authentication:

```javascript
// Traditional
signupUser(userData)
loginUser(userData)

// OTP
sendOTP(phone)
verifyOTP(phone, otp)

// Google
googleLogin(token)

// Profile
updateProfile(userData)

// User
fetchCurrentUser()
```

#### api.js
Axios instance with automatic JWT injection:

```javascript
// Automatically adds Authorization header
// Authorization: Bearer <token>
```

### 3. Pages

#### LoginPage.js
Main login page with tab-based method selection.

**Methods:**
1. Email/Password login (original)
2. Phone OTP login (new)
3. Google Sign-In (new)

**State:**
- `loginMethod` - Selected auth method
- `stage` - Current stage (initial, otp)
- `phone` - Phone number for OTP flow

#### PhoneLoginPage.js
Dedicated page for phone-only authentication (optional).

### 4. CSS Styling

New CSS classes for authentication components:

```css
.form-label              /* Form label */
.form-input             /* Text input */
.form-hint              /* Helper text */
.form-error             /* Error message */
.otp-container          /* OTP grid */
.otp-input              /* Individual OTP digit */
.login-tabs             /* Tab navigation */
.login-tab              /* Tab button */
.divider                /* "or" divider */
.google-login-container /* Google button wrapper */
.alert / .alert-error   /* Alert banners */
.btn / .btn-primary     /* Button variants */
```

---

## Authentication Flows

### Flow 1: Phone OTP Login

```
1. User enters phone number
   ↓
2. Frontend calls POST /api/auth/send-otp
   ✓ Backend generates 6-digit OTP
   ✓ OTP sent via Twilio (or logged in dev mode)
   ↓
3. User enters 6-digit OTP
   ↓
4. Frontend calls POST /api/auth/verify-otp
   ✓ Backend validates OTP
   ✓ User found? → Login existing user
   ✗ User not found? → Create new user
   ✓ Set isPhoneVerified = true
   ✓ Generate JWT token
   ↓
5. Frontend stores token in localStorage
   ↓
6. Redirect to dashboard
```

### Flow 2: Google OAuth Login

```
1. User clicks "Sign in with Google"
   ↓
2. Google Identity Services popup/redirect
   ↓
3. User authenticates with Google
   ↓
4. Frontend receives credential token
   ↓
5. Frontend calls POST /api/auth/google-login
   ✓ Backend verifies token with Google API
   ✓ Extract email, name, googleId
   ✓ User found? → Update user
   ✗ User not found? → Create new user
   ✓ Set isEmailVerified = true
   ✓ Generate JWT token
   ↓
6. Frontend stores token in localStorage
   ↓
7. Redirect to dashboard
```

---

## Environment Setup

### Backend (.env)

```env
# Database
MONGO_URI=mongodb://127.0.0.1:27017/expense-tracker

# Server
PORT=5000
CLIENT_URL=http://localhost:3000

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_in_production

# Twilio (Optional)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_VERIFY_SERVICE=your_twilio_verify_service_id

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
```

### Frontend (.env)

```env
REACT_APP_API_BASE_URL=http://localhost:5000
REACT_APP_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
```

---

## Setup Instructions

### 1. Install Backend Dependencies

```bash
cd backend
npm install
```

Packages added:
- `twilio` - SMS OTP sending
- `google-auth-library` - Google token verification
- `rate-limit` - OTP rate limiting

### 2. Configure Backend

```bash
cp .env.example .env
# Edit .env with your values
```

### 3. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 4. Configure Frontend

```bash
cp .env.example .env
# Edit .env with your Google Client ID
```

### 5. Get Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials (Web application)
5. Add authorized redirect URIs:
   - `http://localhost:3000` (development)
   - Your production domain
6. Copy the Client ID to `.env` files

### 6. Setup Twilio (Optional)

1. Go to [Twilio Console](https://console.twilio.com/)
2. Create a Twilio account
3. Create a Verify Service
4. Copy credentials to backend `.env`

**Without Twilio:**
- OTP will be logged to console in development
- Check terminal for OTP code
- Use in frontend form to test

---

## Security Features

### OTP Security

- ✅ 6-digit random OTP
- ✅ 5-minute expiration
- ✅ Rate limiting (max 5 attempts per 15 minutes)
- ✅ SMS sent via Twilio (encrypted)
- ✅ OTP not stored in user database

### JWT Security

- ✅ HS256 signing algorithm
- ✅ 7-day token expiration
- ✅ Secure secret key required in `.env`
- ✅ Token refresh on each request (in token payload)

### Google OAuth Security

- ✅ Token verified server-side
- ✅ Google Client ID validation
- ✅ Audience validation
- ✅ HTTPS required in production

### General Security

- ✅ Password hashing with bcryptjs (for email/password)
- ✅ Unique constraints on email, phone, googleId
- ✅ User input validation
- ✅ CORS enabled only for trusted origins
- ✅ Sensitive data (password) excluded from responses

---

## Testing

### Test OTP Flow (Without Twilio)

1. Start backend: `npm run dev`
2. Navigate to `/login`
3. Select "Phone OTP" tab
4. Enter any valid phone: `+1234567890`
5. Click "Send OTP"
6. Check terminal for logged OTP
7. Enter OTP in form
8. Should redirect to dashboard

### Test Google Sign-In

1. Ensure `REACT_APP_GOOGLE_CLIENT_ID` is set
2. Navigate to `/login`
3. Select "Email / Password" tab
4. Click Google Sign-In button
5. Sign in with Google account
6. Should redirect to dashboard

### Test Traditional Login

1. Sign up with email/password at `/signup`
2. Login at `/login` with email and password

---

## Troubleshooting

### OTP not sending

**Issue:** "Too many OTP requests"
- **Solution:** Wait 15 minutes for rate limit to reset or clear browser localStorage

**Issue:** "Failed to send OTP"
- **Check:** TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_VERIFY_SERVICE in `.env`
- **Fallback:** Without Twilio, check terminal for logged OTP

### Google Sign-In not working

- **Check:** REACT_APP_GOOGLE_CLIENT_ID is set in frontend `.env`
- **Check:** GOOGLE_CLIENT_ID is set in backend `.env`
- **Check:** Google console has correct authorized redirect URIs

### Token errors after login

- **Check:** JWT_SECRET is set in backend `.env`
- **Check:** Token is stored in localStorage: `localStorage.getItem('token')`
- **Check:** Restart backend after changing JWT_SECRET

---

## API Response Examples

### Send OTP

**Request:**
```
POST /api/auth/send-otp
Content-Type: application/json

{
  "phone": "+1234567890"
}
```

**Response (with Twilio):**
```json
{
  "success": true,
  "message": "OTP sent to your phone number",
  "method": "twilio"
}
```

**Response (development mode):**
```json
{
  "success": true,
  "message": "OTP sent to your phone number (dev mode)",
  "method": "dev",
  "devOtp": "123456"
}
```

### Verify OTP

**Request:**
```
POST /api/auth/verify-otp
Content-Type: application/json

{
  "phone": "+1234567890",
  "otp": "123456"
}
```

**Response:**
```json
{
  "message": "Phone verified successfully.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": null,
    "email": null,
    "phone": "+1234567890",
    "isPhoneVerified": true,
    "isEmailVerified": false
  }
}
```

### Google Login

**Request:**
```
POST /api/auth/google-login
Content-Type: application/json

{
  "token": "eyJhbGciOiJSUzI1NiIsImtpZCI6IjE..."
}
```

**Response:**
```json
{
  "message": "Google login successful.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439012",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": null,
    "isPhoneVerified": false,
    "isEmailVerified": true
  }
}
```

---

## File Structure Summary

### Backend Files Modified/Created:

```
backend/
├── models/
│   └── User.js (updated)
├── controllers/
│   └── authController.js (updated with new methods)
├── routes/
│   └── authRoutes.js (updated with new endpoints)
├── middleware/
│   └── authMiddleware.js (updated)
├── services/
│   └── otpService.js (new)
├── .env.example (updated)
```

### Frontend Files Modified/Created:

```
frontend/
├── src/
│   ├── components/
│   │   ├── PhoneInput.js (new)
│   │   ├── OtpInput.js (new)
│   │   └── GoogleLoginButton.js (new)
│   ├── pages/
│   │   ├── LoginPage.js (updated)
│   │   └── PhoneLoginPage.js (optional)
│   ├── services/
│   │   ├── authService.js (updated)
│   │   └── api.js (unchanged)
│   └── styles.css (updated with new styles)
├── .env.example (updated)
```

---

## Future Enhancements

1. **WhatsApp OTP** - Send OTP via WhatsApp instead of SMS
2. **Email OTP** - Send OTP to email for users without phones
3. **Biometric Auth** - Face/Touch ID on mobile
4. **Multi-factor Authentication** - Add 2FA option
5. **Social Login** - Facebook, GitHub OAuth support
6. **Auth Token Refresh** - Implement refresh tokens for better security

---

## Production Considerations

1. **Use HTTPS** only
2. **Set secure JWT_SECRET** - Use strong random string
3. **Enable rate limiting** on all auth endpoints
4. **Use Redis** instead of in-memory storage for OTP (scalability)
5. **Add CAPTCHA** to prevent bot attacks
6. **Monitor failed login attempts**
7. **Use environment-specific configs**
8. **Enable bank-grade encryption** for sensitive data
9. **Implement audit logging** for auth events
10. **Regular security audits** of authentication flows

---

## Support & Contact

For issues or questions, please refer to the main project documentation or contact the development team.
