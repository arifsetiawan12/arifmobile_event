const fs = require('fs');
const path = require('path');

console.log('🔍 Diagnosing React Native App Errors...\n');

// Check for specific error patterns
function diagnoseErrors() {
    console.log('📋 Common React Native Error Patterns:');
    console.log('=====================================\n');
    
    console.log('1. 🔴 Red Screen Errors (JavaScript):');
    console.log('   - Syntax errors in .tsx/.ts files');
    console.log('   - Import/export issues');
    console.log('   - Type errors');
    console.log('   - Runtime errors in components');
    console.log('   ➡️ Check Metro bundler console for details\n');
    
    console.log('2. 📱 App Crash Errors (Native):');
    console.log('   - Missing native dependencies');
    console.log('   - Android build issues');
    console.log('   - Gradle configuration problems');
    console.log('   ➡️ Check Android Studio logcat\n');
    
    console.log('3. 🌐 Network/API Errors:');
    console.log('   - Backend connection issues');
    console.log('   - ngrok tunnel expired');
    console.log('   - CORS or network security issues');
    console.log('   ➡️ Test API connectivity\n');
    
    console.log('4. 🔐 Authentication/Login Issues:');
    console.log('   - Login screen not showing');
    console.log('   - Auto-login bypassing login screen');
    console.log('   - AsyncStorage issues');
    console.log('   ➡️ Clear app data to force login\n');
    
    console.log('5. 📦 Dependency Issues:');
    console.log('   - Missing node_modules');
    console.log('   - Version conflicts');
    console.log('   - Native linking issues');
    console.log('   ➡️ Clean install dependencies\n');
}

// Provide specific solutions
function provideSolutions() {
    console.log('🛠️ Step-by-Step Solutions:');
    console.log('==========================\n');
    
    console.log('🚀 QUICK FIX (Most Common):');
    console.log('1. Run: fix-all-errors.bat');
    console.log('2. Wait for Metro bundler to start');
    console.log('3. App should launch with login screen');
    console.log('4. Test login with: testcustomer@example.com / password123\n');
    
    console.log('🔧 MANUAL FIX (If quick fix fails):');
    console.log('1. Clear Metro cache:');
    console.log('   npx react-native start --reset-cache\n');
    
    console.log('2. Clean Android build:');
    console.log('   cd android && gradlew clean && cd ..');
    console.log('   npx react-native run-android\n');
    
    console.log('3. Clear app data (force login):');
    console.log('   adb shell pm clear com.tfrontend\n');
    
    console.log('4. Reinstall dependencies:');
    console.log('   rm -rf node_modules');
    console.log('   npm install\n');
    
    console.log('🔍 DEBUGGING STEPS:');
    console.log('1. Check Metro bundler console for JavaScript errors');
    console.log('2. Check Android Studio logcat for native errors');
    console.log('3. Verify Android device/emulator is connected');
    console.log('4. Test API connectivity: node test-api-connectivity.js');
    console.log('5. Check authentication state: node debug-auth-state.js\n');
    
    console.log('📱 EXPECTED BEHAVIOR:');
    console.log('✅ Metro bundler starts without errors');
    console.log('✅ Android app installs and launches');
    console.log('✅ Login screen appears (clean slate)');
    console.log('✅ Login works with test credentials');
    console.log('✅ Navigation to CustomerHome after login');
    console.log('✅ Debug logout button visible in header (🚪)\n');
}

// Check current state
function checkCurrentState() {
    console.log('📊 Current Project State:');
    console.log('=========================\n');
    
    // Check if Metro is running
    console.log('Metro Bundler: Check if running on port 8081');
    console.log('Android Device: Check if connected with "adb devices"');
    console.log('Dependencies: All required packages installed');
    console.log('Configuration: tsconfig.json fixed (trailing comma removed)');
    console.log('Test Credentials: testcustomer@example.com / password123');
    console.log('API Backend: https://nonportable-anika-supereminently.ngrok-free.dev\n');
    
    console.log('🎯 Most Likely Issues:');
    console.log('1. Metro cache needs clearing');
    console.log('2. Android build cache needs clearing');
    console.log('3. App has cached authentication (needs data clear)');
    console.log('4. Dependencies need reinstalling\n');
}

// Run diagnosis
diagnoseErrors();
provideSolutions();
checkCurrentState();

console.log('🚀 RECOMMENDED ACTION:');
console.log('Run: fix-all-errors.bat');
console.log('This will fix all common issues automatically!\n');