# 📱 How to Connect iPhone to Expo App

## Method 1: Manual URL Entry (Easiest)

1. **Open Expo Go app** on your iPhone
2. **Make sure your iPhone is on the same Wi-Fi network** as your computer
3. **In the Expo Go app**, tap "Enter URL manually" (usually at the bottom)
4. **Enter one of these URLs:**

   ```
   exp://192.168.1.169:8081
   ```
   
   OR if tunnel mode is enabled:
   ```
   exp://[tunnel-url].exp.direct:80
   ```

## Method 2: Tunnel Mode (Most Reliable)

If you're having network issues, use tunnel mode:

1. **Stop the current server** (Ctrl+C in terminal)
2. **Start with tunnel:**
   ```bash
   npx expo start --tunnel
   ```
3. **Copy the tunnel URL** shown in the terminal
4. **In Expo Go app**, tap "Enter URL manually"
5. **Paste the tunnel URL** (it will look like: `exp://[random].exp.direct:80`)

## Method 3: LAN Mode (Same Network Required)

1. **Make sure iPhone and computer are on same Wi-Fi**
2. **Start server with LAN:**
   ```bash
   npx expo start --lan
   ```
3. **Use the URL shown** (should be `exp://192.168.1.169:8081`)

## Method 4: iOS Simulator (If you have Xcode)

If you have Xcode installed, you can use the iOS simulator:

```bash
npm run ios
```

This will automatically open the app in the iOS simulator.

## Troubleshooting

### "Unable to connect" error:
- Make sure both devices are on the same Wi-Fi network
- Try tunnel mode: `npx expo start --tunnel`
- Check firewall settings on your computer

### Can't find "Enter URL manually":
- Update Expo Go app to latest version
- Look for a "Connection" or "Connect" button
- Some versions have a text input at the top of the app

### Still not working:
- Restart Expo Go app
- Restart the development server
- Try tunnel mode (most reliable)

## Current Server Info

- **Local IP:** 192.168.1.169
- **Port:** 8081
- **URL:** `exp://192.168.1.169:8081`

