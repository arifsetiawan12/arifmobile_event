@echo off
echo 🔧 Fixing All React Native App Errors...
echo ==========================================

echo.
echo 1️⃣ Clearing Metro cache...
npx react-native start --reset-cache --port 8081 &

echo.
echo 2️⃣ Cleaning Android build...
cd android
call gradlew clean
cd ..

echo.
echo 3️⃣ Clearing node modules and reinstalling...
if exist node_modules (
    echo Removing node_modules...
    rmdir /s /q node_modules
)
echo Installing dependencies...
npm install

echo.
echo 4️⃣ Clearing app data (to show login screen)...
adb shell pm clear com.tfrontend

echo.
echo 5️⃣ Starting Metro bundler...
echo Starting Metro in new window...
start "Metro Bundler" cmd /k "npx react-native start --reset-cache"

echo.
echo 6️⃣ Waiting for Metro to initialize...
timeout /t 10

echo.
echo 7️⃣ Building and running Android app...
npx react-native run-android

echo.
echo ✅ All fixes applied!
echo.
echo 📱 What should happen now:
echo - Metro bundler is running in separate window
echo - Android app should install and launch
echo - Login screen should appear (app data was cleared)
echo - Use test credentials: testcustomer@example.com / password123
echo.
echo 🔍 If you still see errors:
echo - Check Metro bundler window for specific error messages
echo - Check Android Studio logcat for native errors
echo - Ensure Android emulator/device is connected
echo.
echo 💡 Debug tips:
echo - Red screen errors: Check Metro bundler console
echo - App crashes: Check Android logcat
echo - Login not showing: App data was cleared, should show login
echo - Network errors: Verify ngrok URL in config.ts
echo.
pause