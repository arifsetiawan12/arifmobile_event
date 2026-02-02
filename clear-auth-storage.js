// Script untuk clear authentication storage
const { exec } = require('child_process');

console.log('🔧 Clearing Authentication Storage');
console.log('==================================');

// Clear AsyncStorage via ADB
console.log('\n📱 Clearing AsyncStorage from device/emulator...');

const commands = [
    // Clear app data completely
    'adb shell pm clear com.tfrontend',
    
    // Alternative: Clear specific AsyncStorage keys
    'adb shell run-as com.tfrontend rm -rf /data/data/com.tfrontend/databases/RKStorage',
    'adb shell run-as com.tfrontend rm -rf /data/data/com.tfrontend/shared_prefs/RCTAsyncLocalStorage_V1.xml',
];

let completedCommands = 0;

commands.forEach((command, index) => {
    exec(command, (error, stdout, stderr) => {
        completedCommands++;
        
        if (error) {
            console.log(`⚠️ Command ${index + 1} warning:`, error.message);
        } else {
            console.log(`✅ Command ${index + 1} executed successfully`);
        }
        
        if (stdout) {
            console.log(`📤 Output:`, stdout);
        }
        
        if (completedCommands === commands.length) {
            console.log('\n🎯 Storage clearing completed!');
            console.log('\n📋 What was cleared:');
            console.log('• All app data and cache');
            console.log('• AsyncStorage (token, user data)');
            console.log('• Shared preferences');
            console.log('• Database files');
            
            console.log('\n🚀 Next steps:');
            console.log('1. Restart the app: npx react-native run-android');
            console.log('2. App should now require login');
            console.log('3. Test login functionality');
            
            console.log('\n💡 If app still bypasses login:');
            console.log('• Check AuthContext for auto-login logic');
            console.log('• Verify AppNavigator authentication routing');
            console.log('• Look for hardcoded authentication bypass');
        }
    });
});

// Also provide manual instructions
setTimeout(() => {
    console.log('\n📱 Manual clearing instructions:');
    console.log('===============================');
    console.log('1. Go to Android Settings > Apps > TiketEvent');
    console.log('2. Tap "Storage" > "Clear Data"');
    console.log('3. Restart the app');
    console.log('\nOR');
    console.log('1. Uninstall the app completely');
    console.log('2. Run: npx react-native run-android');
}, 2000);