@echo off
echo ========================================
echo ANDROID REBUILD FOR UPLOAD FIX
echo ========================================
echo.

echo 1. Cleaning Android build...
cd android
call gradlew clean
cd ..

echo.
echo 2. Rebuilding React Native Android...
call npx react-native run-android

echo.
echo ========================================
echo ANDROID REBUILD COMPLETE
echo ========================================
echo.
echo Next steps:
echo 1. Test basic API calls first
echo 2. Try upload functionality
echo 3. Check Laravel logs for debugging
echo.
pause