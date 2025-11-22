# 🔧 Troubleshooting: Expo Go Connection Issues

## If Expo Go Doesn't Allow URL Entry

Some versions of Expo Go don't have a manual URL entry option. Here are alternatives:

### Solution 1: Wait for Automatic Detection (Recommended)

1. **Make sure your iPhone and computer are on the same Wi-Fi network**
2. **The server is now running with LAN mode** - it should appear automatically
3. **Wait 10-30 seconds** in Expo Go
4. **Look under "Development servers"** - your server should appear
5. **Tap on it** to connect

### Solution 2: Use iOS Simulator (If you have Xcode)

If you have Xcode installed, you can run directly in the iOS simulator:

```bash
npm run ios
```

This bypasses Expo Go entirely and runs the app directly in the simulator.

### Solution 3: Use Tunnel Mode

Tunnel mode works even if you're on different networks:

1. Stop the current server (Ctrl+C)
2. Run: `npx expo start --tunnel`
3. Wait for the tunnel URL
4. The server should appear automatically in Expo Go

### Solution 4: Check Network Settings

1. **On your iPhone:**
   - Settings → Wi-Fi
   - Make sure you're connected to the same network as your computer
   - Try forgetting and reconnecting to Wi-Fi

2. **On your computer:**
   - Check firewall settings
   - Make sure port 8081 is not blocked

### Solution 5: Update Expo Go

1. Go to App Store
2. Update Expo Go to the latest version
3. Restart the app

### Solution 6: Use Development Build

If you continue having issues, you can create a development build:

```bash
npx expo run:ios
```

This creates a standalone app that doesn't require Expo Go.

## Current Server Status

- Server is running with LAN mode
- Your IP: 192.168.1.169
- Port: 8081
- **The server should appear automatically in Expo Go within 30 seconds**

## Still Having Issues?

1. **Restart Expo Go app** on your iPhone
2. **Restart the development server**
3. **Check the terminal** for any error messages
4. **Try tunnel mode** as a last resort

