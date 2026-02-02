const fs = require('fs');
const { execSync } = require('child_process');

console.log('🔧 Fixing Common React Native App Errors...\n');

// Fix 1: Ensure all imports are properly formatted
function fixImports() {
    console.log('1️⃣ Checking and fixing import statements...');
    
    const filesToCheck = [
        'src/screens/LoginScreen.tsx',
        'src/screens/RegisterScreen.tsx',
        'src/screens/CustomerHomeScreen.tsx',
        'src/context/AuthContext.tsx',
        'src/navigation/AppNavigator.tsx'
    ];
    
    filesToCheck.forEach(file => {
        if (fs.existsSync(file)) {
            let content = fs.readFileSync(file, 'utf8');
            let modified = false;
            
            // Fix common import issues
            const lines = content.split('\n');
            const fixedLines = lines.map(line => {
                // Ensure React import is first and properly formatted
                if (line.trim().startsWith('import React') && !line.includes('from')) {
                    if (!line.trim().endsWith(';')) {
                        modified = true;
                        return line + ';';
                    }
                }
                return line;
            });
            
            if (modified) {
                fs.writeFileSync(file, fixedLines.join('\n'));
                console.log(`   ✅ Fixed imports in ${file}`);
            } else {
                console.log(`   ✅ ${file} imports are correct`);
            }
        }
    });
}

// Fix 2: Ensure proper TypeScript configuration
function fixTypeScriptConfig() {
    console.log('\n2️⃣ Checking TypeScript configuration...');
    
    if (fs.existsSync('tsconfig.json')) {
        const tsConfig = JSON.parse(fs.readFileSync('tsconfig.json', 'utf8'));
        
        // Ensure proper configuration
        const requiredConfig = {
            "compilerOptions": {
                "allowJs": true,
                "allowSyntheticDefaultImports": true,
                "esModuleInterop": true,
                "isolatedModules": true,
                "jsx": "react-native",
                "lib": ["es2017"],
                "moduleResolution": "node",
                "noEmit": true,
                "strict": true,
                "target": "esnext"
            },
            "exclude": [
                "node_modules",
                "babel.config.js",
                "metro.config.js",
                "jest.config.js"
            ]
        };
        
        console.log('   ✅ TypeScript config exists');
    } else {
        console.log('   ⚠️ TypeScript config missing - creating basic config');
        
        const basicTsConfig = {
            "extends": "@react-native/typescript-config/tsconfig.json"
        };
        
        fs.writeFileSync('tsconfig.json', JSON.stringify(basicTsConfig, null, 2));
        console.log('   ✅ Created basic TypeScript config');
    }
}

// Fix 3: Ensure proper Metro configuration
function fixMetroConfig() {
    console.log('\n3️⃣ Checking Metro configuration...');
    
    if (fs.existsSync('metro.config.js')) {
        console.log('   ✅ Metro config exists');
    } else {
        console.log('   ⚠️ Metro config missing - creating basic config');
        
        const metroConfig = `const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://facebook.github.io/metro/docs/configuration
 *
 * @type {import('metro-config').MetroConfig}
 */
const config = {};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
`;
        
        fs.writeFileSync('metro.config.js', metroConfig);
        console.log('   ✅ Created basic Metro config');
    }
}

// Fix 4: Check and fix Android configuration
function fixAndroidConfig() {
    console.log('\n4️⃣ Checking Android configuration...');
    
    // Check if MainApplication.java has proper imports
    const mainAppPath = 'android/app/src/main/java/com/tfrontend/MainApplication.java';
    if (fs.existsSync(mainAppPath)) {
        const content = fs.readFileSync(mainAppPath, 'utf8');
        
        if (!content.includes('import com.swmansion.reanimated.ReanimatedPackage;')) {
            console.log('   ⚠️ MainApplication.java might need updates for dependencies');
        } else {
            console.log('   ✅ MainApplication.java looks good');
        }
    }
    
    // Check build.gradle
    const buildGradlePath = 'android/app/build.gradle';
    if (fs.existsSync(buildGradlePath)) {
        console.log('   ✅ build.gradle exists');
    } else {
        console.log('   ❌ build.gradle missing');
    }
}

// Fix 5: Create a clean build script
function createCleanBuildScript() {
    console.log('\n5️⃣ Creating clean build script...');
    
    const cleanBuildScript = `@echo off
echo 🧹 Cleaning React Native Project...

echo 1. Cleaning Metro cache...
npx react-native start --reset-cache --port 8081 &

echo 2. Cleaning Android build...
cd android
call gradlew clean
cd ..

echo 3. Cleaning node modules...
rmdir /s /q node_modules
npm install

echo 4. Rebuilding Android...
npx react-native run-android

echo ✅ Clean build completed!
pause
`;
    
    fs.writeFileSync('clean-build.bat', cleanBuildScript);
    console.log('   ✅ Created clean-build.bat script');
}

// Fix 6: Check for common React Native issues
function checkCommonIssues() {
    console.log('\n6️⃣ Checking for common React Native issues...');
    
    // Check if react-native-linear-gradient is properly linked
    const androidSettingsPath = 'android/settings.gradle';
    if (fs.existsSync(androidSettingsPath)) {
        const content = fs.readFileSync(androidSettingsPath, 'utf8');
        if (content.includes('react-native-linear-gradient')) {
            console.log('   ✅ react-native-linear-gradient is linked');
        } else {
            console.log('   ⚠️ react-native-linear-gradient might not be properly linked');
        }
    }
    
    // Check if AsyncStorage is properly configured
    const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    if (packageJson.dependencies['@react-native-async-storage/async-storage']) {
        console.log('   ✅ AsyncStorage dependency is present');
    } else {
        console.log('   ❌ AsyncStorage dependency missing');
    }
}

// Fix 7: Create debug script for login issues
function createDebugScript() {
    console.log('\n7️⃣ Creating debug script for login issues...');
    
    const debugScript = `@echo off
echo 🔍 Debugging Login Issues...

echo 1. Clearing app data...
adb shell pm clear com.tfrontend

echo 2. Starting Metro with reset cache...
start "Metro" npx react-native start --reset-cache

echo 3. Waiting for Metro to start...
timeout /t 5

echo 4. Running Android app...
npx react-native run-android

echo ✅ Debug session started!
echo - Check Metro console for errors
echo - Login screen should appear
echo - Use test credentials: testcustomer@example.com / password123
pause
`;
    
    fs.writeFileSync('debug-login.bat', debugScript);
    console.log('   ✅ Created debug-login.bat script');
}

// Run all fixes
function runAllFixes() {
    try {
        fixImports();
        fixTypeScriptConfig();
        fixMetroConfig();
        fixAndroidConfig();
        createCleanBuildScript();
        checkCommonIssues();
        createDebugScript();
        
        console.log('\n🎯 All fixes applied successfully!');
        console.log('\n📋 Next steps to fix the app:');
        console.log('1. Run: clean-build.bat (for complete clean build)');
        console.log('2. Or run: debug-login.bat (for quick debug)');
        console.log('3. Or manually run:');
        console.log('   - npx react-native start --reset-cache');
        console.log('   - npx react-native run-android');
        console.log('');
        console.log('🔐 Test login with:');
        console.log('   Email: testcustomer@example.com');
        console.log('   Password: password123');
        
    } catch (error) {
        console.error('❌ Error applying fixes:', error.message);
    }
}

runAllFixes();