@echo off
echo 🔧 Fixing React Native Network Issues...

echo 📱 Step 1: Stopping Metro bundler...
taskkill /f /im node.exe 2>nul

echo 🧹 Step 2: Cleaning React Native cache...
npx react-native start --reset-cache &

echo ⏳ Step 3: Waiting for Metro to start...
timeout /t 15

echo 📱 Step 4: Cleaning Android build...
cd android
call gradlew clean
cd ..

echo 🚀 Step 5: Building and running Android app...
npx react-native run-android

echo ✅ React Native network fix completed!
echo 💡 App should now handle network requests better
echo 📱 Test upload functionality in the app

echo.
echo 🔍 If still having issues, try:
echo 1. Use physical device instead of emulator
echo 2. Try different WiFi network
echo 3. Disable VPN if active
echo 4. Check device internet connectivity

pause