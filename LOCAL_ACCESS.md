# 💻 Local Access Guide

## 🌐 Web Version (Browser - Port 19006)

**To open in your browser:**

```bash
npx expo start --web
```

**What happens:**
- ✅ Opens automatically at `http://localhost:19006`
- ✅ Works in your browser (Chrome, Safari, Firefox, etc.)
- ✅ No Expo Go app needed!
- ✅ Perfect for development

**Or press `w`** when server is already running to open web version.

---

## 📱 Mobile Version (Expo Go - Port 8081)

**To use with Expo Go on your phone:**

```bash
npx expo start
```

**What happens:**
- ✅ Server runs on port `8081`
- ✅ Shows QR code in terminal
- ✅ URL looks like: `exp://192.168.1.169:8081`
- ✅ Open in Expo Go app (not browser!)

**To access:**
1. Make sure phone and computer are on **same Wi-Fi**
2. Open **Expo Go app** on your phone
3. Scan QR code OR enter URL manually

---

## 🔄 Quick Commands:

```bash
# Web browser (localhost:19006)
npx expo start --web

# Mobile (Expo Go)
npx expo start

# Tunnel mode (shareable URL)
npx expo start --tunnel
```

---

## 📋 Ports Reference:

- **19006** = Web version (browser)
- **8081** = Mobile version (Expo Go)
- **Tunnel** = Public shareable URL (works anywhere)

---

## ✅ Your Question:

**"If I want to log in via localhost, I do npx start and open 19006?"**

**Answer:** Almost! Use:
```bash
npx expo start --web
```

Then open `http://localhost:19006` in your browser! ✨



