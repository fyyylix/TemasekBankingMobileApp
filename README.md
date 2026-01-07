# QR Code Login Banking App

A React Native (Expo) mobile application for secure QR code-based login authentication for banking systems.

## Features

- **QR Code Login** - Secure passwordless authentication by scanning QR codes
- **Token Verification** - Backend validation of QR tokens with expiry mechanism
- **User Dashboard** - View account balance and recent transactions
- **Profile Management** - Manage user profile and settings
- **Secure Storage** - Uses Expo SecureStore for sensitive data
- **Error Handling** - Clear feedback for scan failures and expired tokens
- **Logout Functionality** - Secure session invalidation

## Prerequisites

- Node.js (v16 or newer)
- npm or yarn
- Expo CLI
- iOS Simulator (Mac) or Android Emulator, or physical device with Expo Go app

## Installation

1. **Navigate to the MobileApp directory:**
   ```bash
   cd MobileApp
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npx expo start
   ```

4. **Run on device/emulator:**
   - Press `a` for Android emulator
   - Press `i` for iOS simulator
   - Scan QR code with Expo Go app on physical device

## Project Structure

```
MobileApp/
├── App.js                    # Main app entry point with navigation
├── app.json                  # Expo configuration
├── package.json              # Dependencies
├── src/
│   ├── components/           # Reusable UI components
│   │   ├── Button.js
│   │   ├── Card.js
│   │   ├── AlertModal.js
│   │   ├── LoadingOverlay.js
│   │   └── index.js
│   ├── constants/            # App constants and theme
│   │   └── theme.js
│   ├── context/              # React Context providers
│   │   └── AuthContext.js
│   ├── screens/              # App screens
│   │   ├── LoginScreen.js
│   │   ├── QRScannerScreen.js
│   │   ├── DashboardScreen.js
│   │   ├── ProfileScreen.js
│   │   ├── TransactionsScreen.js
│   │   └── index.js
│   ├── services/             # API services
│   │   └── api.js
│   └── utils/                # Utility functions
│       ├── qrUtils.js
│       ├── validation.js
│       ├── formatters.js
│       └── index.js
└── assets/                   # Images and icons
```

## Configuration

### Backend API

Update the API base URL in `src/services/api.js`:

```javascript
const API_BASE_URL = 'https://your-banking-api.com/api';
```

### QR Code Format

The app expects QR codes in the following JSON format:

```json
{
  "token": "unique_authentication_token",
  "expiresAt": "2026-01-07T12:00:00Z",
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
