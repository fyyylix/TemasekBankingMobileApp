# QR 2FA Approval Mobile App

A React Native mobile app (Expo) that enables QR-code based 2FA approval for web logins.

## Overview

This app works as part of a 2FA flow:
1. User logs in on the **website** with username + password
2. If password is correct, website shows a **2FA screen with a QR code**
3. User opens this **mobile app**, scans the QR code, and taps **Approve**
4. The approval completes 2FA on the website (website then finishes login)

**This is NOT "login with QR"** - it's QR scanning as the 2FA step after password entry.

## Features

- ✅ Secure device registration
- ✅ QR code scanning for 2FA challenges
- ✅ Support for multiple QR payload formats
- ✅ Secure token and device ID storage
- ✅ Clean, modern UI
- ✅ Works with Expo Go (no native build required)

## Tech Stack

- **Framework**: Expo (React Native)
- **Language**: JavaScript
- **Navigation**: React Navigation
- **Key Dependencies**:
  - `expo-camera` - QR code scanning
  - `expo-secure-store` - Secure storage for tokens and device ID
  - `axios` - HTTP requests
  - `@react-navigation/native` - Navigation

## Prerequisites

- Node.js 18+ installed
- Expo Go app on your phone ([iOS](https://apps.apple.com/app/expo-go/id982107779) | [Android](https://play.google.com/store/apps/details?id=host.exp.exponent))
- A working backend with the required endpoints (see below)

## Backend Requirements

Your backend must provide these endpoints:

### 1. Register Device
```
POST /api/devices/register
Authorization: Bearer <token>

Body:
{
  "deviceId": "string",
  "deviceName": "string",
  "platform": "ios|android"
}
```

### 2. Approve 2FA
```
POST /api/qr-2fa/approve
Authorization: Bearer <token>

Body:
{
  "challengeId": "string",  // starts with "c2fa_"
  "deviceId": "string"
}
```

## Supported QR Formats

The app can parse QR codes in these formats:

1. **Plain string**: `c2fa_xxx`
2. **JSON**: `{"v":1,"challengeId":"c2fa_xxx"}`
3. **Query string**: `v=1&challengeId=c2fa_xxx` or `c=c2fa_xxx`

**Rule**: All challengeIds must start with `c2fa_`

## Installation & Setup

### Step 1: Clone/Download the Project
```bash
cd MobileApp
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Configure API Endpoint
Edit `src/config/api.js` and update the API base URL:

```javascript
export const API_BASE_URL = 'http://localhost:3000'; // Change to your backend URL
```

**Important Notes:**
- For iOS Simulator: Use `http://localhost:3000`
- For Android Emulator: Use `http://10.0.2.2:3000`
- For physical devices: Use your computer's local IP (e.g., `http://192.168.1.100:3000`)

### Step 4: Start the Development Server
```bash
npm start
```

This will start the Expo development server and show a QR code in your terminal.

### Step 5: Run on Your Phone
1. Open the **Expo Go** app on your phone
2. Scan the QR code from the terminal (or metro bundler)
3. Wait for the app to load

## Usage Guide

### First Time Setup

1. **Get Your Auth Token**
   - Obtain a Bearer token from your backend/dashboard
   - This token will be used to authenticate API requests

2. **Open the App**
   - The home screen shows your auto-generated Device ID
   
3. **Add Auth Token**
   - Paste your Bearer token in the "Auth Token" field
   - Tap "Save Token"

4. **Register Device** (One-time)
   - Optionally edit the device name
   - Tap "Register Device"
   - Wait for confirmation

### Approving 2FA

1. **Initiate Web Login**
   - Go to your website and enter username + password
   - Website will show a 2FA QR code

2. **Scan QR Code**
   - In the mobile app, tap "📱 Scan 2FA QR Code"
   - Point camera at the QR code on the website
   - App will vibrate when detected

3. **Approve**
   - Review the Challenge ID
   - Tap "✓ Approve" to confirm
   - Return to the browser

4. **Complete Login**
   - The website will detect the approval and complete login

## Project Structure

```
MobileApp/
├── App.js                      # Main app entry with navigation
├── src/
│   ├── config/
│   │   └── api.js             # API configuration
│   ├── services/
│   │   ├── api.js             # API client & endpoint calls
│   │   └── storage.js         # Secure storage utilities
│   ├── utils/
│   │   └── qrParser.js        # QR code parsing logic
│   └── screens/
│       ├── HomeScreen.js       # Main screen (device registration)
│       ├── ScanScreen.js       # QR scanner
│       └── ApproveScreen.js    # 2FA approval confirmation
├── package.json
└── README.md
```

## Key Files Explained

- **App.js**: Sets up navigation between Home, Scan, and Approve screens
- **src/config/api.js**: API base URL and endpoint paths
- **src/services/storage.js**: Manages secure storage (deviceId, auth token)
- **src/services/api.js**: HTTP client for backend communication
- **src/utils/qrParser.js**: Parses different QR code formats
- **src/screens/HomeScreen.js**: Device registration and token management
- **src/screens/ScanScreen.js**: Camera-based QR scanner
- **src/screens/ApproveScreen.js**: 2FA approval interface

## Troubleshooting

### Camera Not Working
- **iOS**: Check Settings → Privacy → Camera → Expo Go
- **Android**: Check Settings → Apps → Expo Go → Permissions → Camera

### Cannot Connect to Backend
- Make sure your backend is running
- Check the API_BASE_URL in `src/config/api.js`
- For physical devices, use your computer's local IP address
- Ensure phone and computer are on the same network

### "No authentication token found"
- Make sure you've pasted and saved your Bearer token on the Home screen

### "Challenge not found or expired"
- The QR code may have expired
- Generate a new QR code on the website and scan again

### "Device not registered"
- Tap "Register Device" on the Home screen first
- Make sure your auth token is valid

## Development Notes

- Device ID is auto-generated with prefix `d_` and stored securely
- Challenge IDs must start with `c2fa_` (configurable in code)
- All sensitive data is stored using `expo-secure-store`
- QR scanner includes debouncing to prevent duplicate scans

## Security Considerations

- ✅ Tokens stored in SecureStore (encrypted)
- ✅ Device IDs are unique per installation
- ✅ Challenge validation on backend
- ⚠️ In production, implement proper token refresh logic
- ⚠️ Add token expiration handling
- ⚠️ Consider adding biometric authentication

## Next Steps (Optional Enhancements)

- Add proper login screen (replace token paste)
- Implement token refresh mechanism
- Add biometric authentication (Face ID / Touch ID)
- Add push notifications for 2FA requests
- Implement device management (view/revoke devices)
- Add better error recovery

## API Response Examples

### Successful Device Registration
```json
{
  "success": true,
  "deviceId": "d_1737026400000_abc123",
  "message": "Device registered successfully"
}
```

### Successful 2FA Approval
```json
{
  "success": true,
  "message": "2FA approved",
  "challengeId": "c2fa_xxx"
}
```

### Error Response
```json
{
  "error": "Challenge not found or expired",
  "code": "CHALLENGE_NOT_FOUND"
}
```

## License

MIT

## Support

For issues or questions:
1. Check this README
2. Review the code comments
3. Check backend logs for API errors
4. Verify network connectivity

---

**Ready to test!** Start the app and scan your first 2FA QR code. 🚀

  "sessionId": "session_identifier"
}
```

Or as a plain token string.

## API Endpoints

The app expects the following backend endpoints:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/auth/qr-verify` | POST | Verify QR token and authenticate |
| `/auth/logout` | POST | Invalidate user session |
| `/auth/refresh` | POST | Refresh authentication token |
| `/user/profile` | GET | Get user profile data |
| `/user/account` | GET | Get account information |
| `/user/transactions` | GET | Get transaction history |

## Security Features

1. **Secure Storage** - Uses Expo SecureStore (Keychain on iOS, Keystore on Android)
2. **HTTPS Only** - All API communication over HTTPS
3. **Token Expiry** - QR tokens expire after 5 minutes
4. **Session Management** - Proper session invalidation on logout
5. **Input Validation** - Sanitization of all user inputs

## Demo Mode

The app includes demo data for testing without a backend:

1. Launch the app
2. Tap "Login with QR Code"
3. Allow camera permission
4. Scan any QR code (demo mode will simulate successful login)

## Building for Production

### Android (APK/AAB)

```bash
npx expo build:android
# or for EAS Build
npx eas build --platform android
```

### iOS (IPA)

```bash
npx expo build:ios
# or for EAS Build
npx eas build --platform ios
```

## Customization

### Theme

Edit `src/constants/theme.js` to customize:
- Colors
- Typography
- Spacing
- Border radius
- Shadows

### Branding

Update app name and icons in `app.json`:
- `expo.name` - App name
- `expo.icon` - App icon
- `expo.splash` - Splash screen

## Troubleshooting

### Camera Permission Issues

If camera doesn't work:
1. Uninstall the app
2. Clear Expo Go cache
3. Reinstall and grant permissions

### QR Scanner Not Working

1. Ensure good lighting
2. Hold device steady
3. Keep QR code within frame markers

## License

This project is for educational purposes.
