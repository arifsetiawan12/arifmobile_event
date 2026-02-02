#!/usr/bin/env node

/**
 * Fix Current Errors
 * Comprehensive error fixing script
 */

const fs = require('fs');
const { execSync } = require('child_process');

console.log('🔧 FIXING CURRENT ERRORS');
console.log('=========================');

// Function to run command safely
function runCommand(command, description) {
    try {
        console.log(`\n🔄 ${description}...`);
        const result = execSync(command, { encoding: 'utf8', stdio: 'pipe' });
        console.log(`✅ ${description} completed`);
        return result;
    } catch (error) {
        console.log(`❌ ${description} failed:`, error.message);
        return null;
    }
}

// Function to check if file exists
function fileExists(path) {
    try {
        return fs.existsSync(path);
    } catch (error) {
        return false;
    }
}

// 1. Clean and rebuild
console.log('\n1️⃣ Cleaning project...');
runCommand('npx react-native clean', 'Clean React Native cache');

// 2. Install dependencies
console.log('\n2️⃣ Installing dependencies...');
runCommand('npm install', 'Install npm dependencies');

// 3. Fix Metro cache
console.log('\n3️⃣ Clearing Metro cache...');
runCommand('npx react-native start --reset-cache --port 8082', 'Reset Metro cache');

// 4. Check for common issues
console.log('\n4️⃣ Checking for common issues...');

// Check if PaymentScreen exists
if (fileExists('src/screens/PaymentScreen.tsx')) {
    console.log('✅ PaymentScreen.tsx exists');
} else {
    console.log('❌ PaymentScreen.tsx missing');
}

// Check if AppNavigator exists
if (fileExists('src/navigation/AppNavigator.tsx')) {
    console.log('✅ AppNavigator.tsx exists');
} else {
    console.log('❌ AppNavigator.tsx missing');
}

// 5. Try to bundle
console.log('\n5️⃣ Testing bundle...');
const bundleResult = runCommand(
    'npx react-native bundle --platform android --dev false --entry-file index.js --bundle-output /tmp/test.bundle',
    'Test bundle creation'
);

if (bundleResult) {
    console.log('✅ Bundle creation successful');
} else {
    console.log('❌ Bundle creation failed - checking specific errors...');
    
    // Try to get more specific error info
    try {
        execSync('npx react-native doctor', { encoding: 'utf8', stdio: 'inherit' });
    } catch (error) {
        console.log('Doctor check completed with issues');
    }
}

console.log('\n🏁 Error fixing completed');
console.log('If errors persist, check the Metro bundler output for specific issues.');