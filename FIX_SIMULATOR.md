# 🔧 Fix iOS Simulator Issue

## Problem
`No iOS devices available in Simulator.app`

## Solution 1: Create a Simulator Device (Recommended)

1. **Open Xcode**
2. **Go to:** Window → Devices and Simulators (or press `Cmd + Shift + 2`)
3. **Click the "+" button** at the bottom left
4. **Choose:**
   - Device Type: iPhone 14 Pro (or any recent iPhone)
   - OS Version: Latest iOS version available
5. **Click "Create"**
6. **Wait for it to finish**
7. **Close Xcode**

Then run:
```bash
npm run ios
```

## Solution 2: Boot an Existing Simulator

If you already have simulators but they're not running:

```bash
# List all simulators
xcrun simctl list devices

# Boot the first available iPhone simulator
xcrun simctl boot "iPhone 14 Pro" 2>/dev/null || xcrun simctl boot "iPhone 15" 2>/dev/null || echo "Need to create one first"

# Then run the app
npm run ios
```

## Solution 3: Use Web Instead (Easier!)

Since simulator setup can be tricky, let's use the web version which works immediately:

```bash
npx expo start --web
```

Then open `http://localhost:19006` in your browser.

## Quick Fix Command

Try this:
```bash
open -a Simulator
```

Then in the Simulator menu: **File → New Device** and create an iPhone.

