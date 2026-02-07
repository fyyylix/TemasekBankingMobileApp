# 🚀 Quick Start Guide - QR 2FA Mobile App

## 5-Minute Setup

### 1️⃣ Install Dependencies (1 min)
```bash
cd MobileApp
npm install
```

### 2️⃣ Configure Backend URL (30 sec)
Open `src/config/api.js` and update:
```javascript
export const API_BASE_URL = 'http://YOUR_IP:3000'; // e.g., http://192.168.1.100:3000
```

**Quick Tips:**
- **iOS Simulator**: `http://localhost:3000`
- **Android Emulator**: `http://10.0.2.2:3000`
- **Physical Device**: Use your computer's local IP (Settings → Network)

### 3️⃣ Start the App (30 sec)
```bash
npm start
```

### 4️⃣ Open in Expo Go (1 min)
1. Install **Expo Go** on your phone:
   - [iOS App Store](https://apps.apple.com/app/expo-go/id982107779)
   - [Android Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)

2. Scan the QR code from your terminal

### 5️⃣ Setup in App (2 min)
1. **Get your Bearer token** from your backend
2. Paste it into the **Auth Token** field
3. Tap **Save Token**
4. Tap **Register Device**
5. Done! ✅

---

## Testing the Flow

### On Website:
1. Go to your login page
2. Enter username + password
3. Website shows 2FA QR code

### On Mobile:
1. Tap **📱 Scan 2FA QR Code**
2. Point camera at QR code
3. Review Challenge ID
4. Tap **✓ Approve**

### Back to Website:
- Login completes automatically! 🎉

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| **Camera not working** | Go to phone Settings → Expo Go → Enable Camera |
| **Can't connect to backend** | Use your computer's IP address, not localhost |
| **"No token found"** | Paste and save your Bearer token first |
| **QR not scanning** | Make sure QR code contains `c2fa_` challenge ID |

---

## File Structure Overview

```
MobileApp/
├── src/
│   ├── config/api.js           ← Change backend URL here
│   ├── screens/
│   │   ├── HomeScreen.js       ← Token management & device registration
│   │   ├── ScanScreen.js       ← QR scanner
│   │   └── ApproveScreen.js    ← Approval UI
│   ├── services/
│   │   ├── api.js              ← API calls to backend
│   │   └── storage.js          ← Secure token storage
│   └── utils/
│       └── qrParser.js         ← Parse QR formats
└── App.js                      ← Navigation setup
```

---

## Backend Endpoints Required

Your backend must implement:

```
POST /api/devices/register
POST /api/qr-2fa/approve
```

See [README.md](README.md) for full API specifications.

---

## Next Steps

- ✅ Test with a real 2FA flow
- ✅ Check backend logs for debugging
- 📱 Add more devices
- 🔒 Enable biometrics (optional)

---

**Need help?** Check the full [README.md](README.md) for detailed docs!
