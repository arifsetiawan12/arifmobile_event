@echo off
echo.
echo ========================================
echo  CLEANING AND REBUILDING REACT NATIVE
echo ========================================
echo.

echo 1. Cleaning Android build cache...
cd android
call gradlew clean
cd ..
echo ✅ Android build cache cleaned
echo.

echo 2. Clearing React Native cache...
call npx react-native start --reset-cache --port 8081 &
timeout /t 5 /nobreak > nul
taskkill /f /im node.exe > nul 2>&1
echo ✅ React Native cache cleared
echo.

echo 3. Clearing npm cache...
call npm start --reset-cache
echo ✅ NPM cache cleared
echo.

echo 4. Ready to rebuild...
echo Run: npx react-native run-android
echo.
echo ========================================
echo  CLEANUP COMPLETED
echo ========================================
pause