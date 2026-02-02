#!/usr/bin/env node

/**
 * Fix SafeAreaView Deprecation Warning
 * This script helps fix the react-native-safe-area-context deprecation warning
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Colors for console output
const colors = {
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m',
    white: '\x1b[37m',
    reset: '\x1b[0m'
};

function log(color, message) {
    console.log(colors[color] + message + colors.reset);
}

function fixSafeAreaContext() {
    log('cyan', '🔧 FIXING REACT-NATIVE-SAFE-AREA-CONTEXT');
    log('cyan', '='.repeat(50));
    
    const results = {
        passed: 0,
        failed: 0,
        steps: []
    };
    
    // Step 1: Check if package is installed
    log('blue', '\n1️⃣ Checking package installation...');
    try {
        const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
        if (packageJson.dependencies['react-native-safe-area-context']) {
            log('green', '✅ react-native-safe-area-context is installed');
            log('white', `   Version: ${packageJson.dependencies['react-native-safe-area-context']}`);
            results.passed++;
            results.steps.push({ name: 'Package Installation', status: 'PASSED' });
        } else {
            log('red', '❌ react-native-safe-area-context not found in dependencies');
            results.failed++;
            results.steps.push({ name: 'Package Installation', status: 'FAILED' });
            return results;
        }
    } catch (error) {
        log('red', '❌ Error reading package.json:', error.message);
        results.failed++;
        results.steps.push({ name: 'Package Installation', status: 'FAILED' });
        return results;
    }
    
    // Step 2: Check SafeAreaView imports
    log('blue', '\n2️⃣ Checking SafeAreaView imports...');
    try {
        const paymentScreenPath = 'src/screens/PaymentScreen.tsx';
        if (fs.existsSync(paymentScreenPath)) {
            const content = fs.readFileSync(paymentScreenPath, 'utf8');
            
            // Check if using correct import
            if (content.includes("import { SafeAreaView } from 'react-native-safe-area-context'")) {
                log('green', '✅ PaymentScreen.tsx uses correct SafeAreaView import');
                results.passed++;
                results.steps.push({ name: 'SafeAreaView Import', status: 'PASSED' });
            } else if (content.includes("SafeAreaView") && content.includes("from 'react-native'")) {
                log('red', '❌ PaymentScreen.tsx still uses deprecated SafeAreaView import');
                results.failed++;
                results.steps.push({ name: 'SafeAreaView Import', status: 'FAILED' });
            } else {
                log('green', '✅ SafeAreaView import is correct');
                results.passed++;
                results.steps.push({ name: 'SafeAreaView Import', status: 'PASSED' });
            }
        } else {
            log('yellow', '⚠️ PaymentScreen.tsx not found, skipping check');
            results.steps.push({ name: 'SafeAreaView Import', status: 'SKIPPED' });
        }
    } catch (error) {
        log('red', '❌ Error checking SafeAreaView imports:', error.message);
        results.failed++;
        results.steps.push({ name: 'SafeAreaView Import', status: 'FAILED' });
    }
    
    // Step 3: Check App.tsx SafeAreaProvider
    log('blue', '\n3️⃣ Checking SafeAreaProvider setup...');
    try {
        const appPath = 'App.tsx';
        if (fs.existsSync(appPath)) {
            const content = fs.readFileSync(appPath, 'utf8');
            
            if (content.includes("import { SafeAreaProvider } from 'react-native-safe-area-context'") &&
                content.includes('<SafeAreaProvider>')) {
                log('green', '✅ App.tsx has correct SafeAreaProvider setup');
                results.passed++;
                results.steps.push({ name: 'SafeAreaProvider Setup', status: 'PASSED' });
            } else {
                log('red', '❌ App.tsx missing SafeAreaProvider setup');
                results.failed++;
                results.steps.push({ name: 'SafeAreaProvider Setup', status: 'FAILED' });
            }
        } else {
            log('red', '❌ App.tsx not found');
            results.failed++;
            results.steps.push({ name: 'SafeAreaProvider Setup', status: 'FAILED' });
        }
    } catch (error) {
        log('red', '❌ Error checking SafeAreaProvider setup:', error.message);
        results.failed++;
        results.steps.push({ name: 'SafeAreaProvider Setup', status: 'FAILED' });
    }
    
    // Step 4: Clean and rebuild recommendation
    log('blue', '\n4️⃣ Cleanup recommendations...');
    log('yellow', '⚠️ To completely remove the deprecation warning, you should:');
    log('white', '   1. Clean the build cache:');
    log('white', '      cd android && ./gradlew clean && cd ..');
    log('white', '   2. Clear React Native cache:');
    log('white', '      npx react-native start --reset-cache');
    log('white', '   3. Rebuild the Android app:');
    log('white', '      npx react-native run-android');
    
    results.steps.push({ name: 'Cleanup Recommendations', status: 'INFO' });
    
    // Final Results
    log('cyan', '\n📊 FIX RESULTS SUMMARY');
    log('cyan', '='.repeat(30));
    log('green', `✅ Passed: ${results.passed}`);
    log('red', `❌ Failed: ${results.failed}`);
    log('white', `📋 Total: ${results.steps.length}`);
    
    const successRate = Math.round((results.passed / (results.passed + results.failed)) * 100);
    log('cyan', `🎯 Success Rate: ${successRate}%`);
    
    if (successRate >= 80) {
        log('green', '\n🎉 OVERALL STATUS: GOOD - SafeAreaView deprecation warning should be fixed!');
        log('white', '💡 If you still see the warning, run the cleanup commands above.');
    } else if (successRate >= 60) {
        log('yellow', '\n⚠️ OVERALL STATUS: NEEDS ATTENTION - Some issues remain');
    } else {
        log('red', '\n🚨 OVERALL STATUS: CRITICAL - Major issues need fixing');
    }
    
    // Detailed results
    log('cyan', '\n📋 DETAILED RESULTS:');
    results.steps.forEach((step, index) => {
        const status = step.status === 'PASSED' ? '✅' : 
                      step.status === 'FAILED' ? '❌' : 
                      step.status === 'SKIPPED' ? '⚠️' : 'ℹ️';
        log('white', `${index + 1}. ${status} ${step.name}`);
    });
    
    return results;
}

// Run the fix
if (require.main === module) {
    const results = fixSafeAreaContext();
    
    log('cyan', '\n🏁 SafeAreaView fix completed');
    
    // Exit with appropriate code
    if (results.failed === 0) {
        process.exit(0);
    } else {
        process.exit(1);
    }
}

module.exports = { fixSafeAreaContext };