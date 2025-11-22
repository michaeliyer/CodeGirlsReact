# 🔌 How Server Sharing Works

## ✅ YES - Server Must Be Running!

**Important:** Your computer needs to be running the Expo server for your sister to access the app.

## 🔄 How It Works:

### With Tunnel Mode (What You're Using):

1. **Your computer** runs the Expo server
2. **Tunnel mode** creates a public URL that goes through Expo's servers
3. **Your sister** opens the URL on her phone
4. **The URL connects** back to your computer through the tunnel
5. **She sees your app** in real-time! ✨

### What This Means:

- ✅ **Server must be running** on your computer
- ✅ **You can share from anywhere** (different Wi-Fi, cities, etc.)
- ✅ **Your sister can access it** from anywhere
- ✅ **It works in real-time** - changes you make appear instantly

### When to Stop the Server:

- ❌ When you close your laptop or shut down
- ❌ When you stop the server (Ctrl+C in terminal)
- ❌ When you go offline/disconnect internet

**Once you stop the server, your sister can no longer access the app.**

---

## 🌐 Alternative: Deploy Online (Server Always Running)

If you want it to work **without your computer running**, you can deploy it online:

### Option 1: Expo Hosting (Permanent URL)
```bash
npx expo publish
```
- Creates a permanent URL: `exp://exp.host/@yourusername/codegirlsreact`
- Works forever, even when your computer is off
- Updates when you publish changes

### Option 2: Web Deployment (Works in Browser)
```bash
# Build for web
npx expo export:web

# Deploy to Vercel (free)
# Visit vercel.com and drag the web-build folder
```
- Creates a permanent web URL
- Works in any browser
- No server needed!

---

## 🎯 Quick Answer:

**Right Now:**
- ✅ Keep server running on your computer
- ✅ Share tunnel URL with sister
- ✅ She can access it while your server is running

**For Permanent Access:**
- Publish to Expo hosting (works forever)
- Or deploy web version (works in browser)

