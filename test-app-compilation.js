const fs = require('fs');
const path = require('path');

console.log('🔍 Testing App Compilation Issues...\n');

// Check for common compilation issues
function checkCommonIssues() {
    console.log('1️⃣ Checking for common React Native issues...');
    
    // Check if all required files exist
    const requiredFiles = [
        'App.tsx',
        'src/screens/LoginScreen.tsx',
        'src/screens/RegisterScreen.tsx',
        'src/screens/CustomerHomeScreen.tsx',
        'src/context/AuthContext.tsx',
        'src/navigation/AppNavigator.tsx',
        'src/api/auth.ts',
        'src/components/SuccessModal.tsx',
        'src/types/index.ts'
    ];
    
    let missingFiles = [];
    requiredFiles.forEach(file => {
        if (!fs.existsSync(file)) {
            missingFiles.push(file);
        }
    });
    
    if (missingFiles.length > 0) {
        console.log('❌ Missing files:');
        missingFiles.forEach(file => console.log(`   - ${file}`));
    } else {
        console.log('✅ All required files exist');
    }
    
    // Check for syntax issues in key files
    console.log('\n2️⃣ Checking for potential syntax issues...');
    
    const keyFiles = [
        'src/screens/LoginScreen.tsx',
        'src/screens/CustomerHomeScreen.tsx',
        'src/context/AuthContext.tsx'
    ];
    
    keyFiles.forEach(file => {
        if (fs.existsSync(file)) {
            const content = fs.readFileSync(file, 'utf8');
            
            // Check for common syntax issues
            const issues = [];
            
            // Check for unmatched brackets
            const openBrackets = (content.match(/\{/g) || []).length;
            const closeBrackets = (content.match(/\}/g) || []).length;
            if (openBrackets !== closeBrackets) {
                issues.push('Unmatched curly brackets');
            }
            
            // Check for unmatched parentheses
            const openParens = (content.match(/\(/g) || []).length;
            const closeParens = (content.match(/\)/g) || []).length;
            if (openParens !== closeParens) {
                issues.push('Unmatched parentheses');
            }
            
            // Check for missing semicolons in import statements
            const importLines = content.split('\n').filter(line => line.trim().startsWith('import'));
            importLines.forEach((line, index) => {
                if (!line.trim().endsWith(';') && !line.includes('from')) {
                    issues.push(`Missing semicolon in import at line ${index + 1}`);
                }
            });
            
            if (issues.length > 0) {
                console.log(`❌ ${file}:`);
                issues.forEach(issue => console.log(`   - ${issue}`));
            } else {
                console.log(`✅ ${file} - No obvious syntax issues`);
            }
        }
    });
    
    // Check package.json dependencies
    console.log('\n3️⃣ Checking dependencies...');
    
    if (fs.existsSync('package.json')) {
        const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
        const requiredDeps = [
            'react',
            'react-native',
            'react-native-linear-gradient',
            '@react-native-async-storage/async-storage',
            '@react-navigation/native',
            '@react-navigation/native-stack',
            'axios'
        ];
        
        const missingDeps = requiredDeps.filter(dep => 
            !packageJson.dependencies[dep] && !packageJson.devDependencies[dep]
        );
        
        if (missingDeps.length > 0) {
            console.log('❌ Missing dependencies:');
            missingDeps.forEach(dep => console.log(`   - ${dep}`));
        } else {
            console.log('✅ All required dependencies present');
        }
    }
    
    // Check for Metro config
    console.log('\n4️⃣ Checking Metro configuration...');
    
    if (fs.existsSync('metro.config.js')) {
        console.log('✅ Metro config exists');
    } else {
        console.log('⚠️ Metro config missing - might cause bundling issues');
    }
    
    // Check for Android configuration
    console.log('\n5️⃣ Checking Android configuration...');
    
    const androidFiles = [
        'android/app/src/main/AndroidManifest.xml',
        'android/app/build.gradle',
        'android/settings.gradle'
    ];
    
    androidFiles.forEach(file => {
        if (fs.existsSync(file)) {
            console.log(`✅ ${file} exists`);
        } else {
            console.log(`❌ ${file} missing`);
        }
    });
}

// Check for specific error patterns
function checkErrorPatterns() {
    console.log('\n6️⃣ Checking for common error patterns...');
    
    // Check AuthContext for potential issues
    if (fs.existsSync('src/context/AuthContext.tsx')) {
        const content = fs.readFileSync('src/context/AuthContext.tsx', 'utf8');
        
        if (!content.includes('export const useAuth')) {
            console.log('❌ useAuth hook not properly exported');
        } else {
            console.log('✅ useAuth hook properly exported');
        }
        
        if (!content.includes('AuthProvider')) {
            console.log('❌ AuthProvider not found');
        } else {
            console.log('✅ AuthProvider found');
        }
    }
    
    // Check App.tsx for proper setup
    if (fs.existsSync('App.tsx')) {
        const content = fs.readFileSync('App.tsx', 'utf8');
        
        if (!content.includes('AuthProvider')) {
            console.log('❌ AuthProvider not used in App.tsx');
        } else {
            console.log('✅ AuthProvider properly used in App.tsx');
        }
        
        if (!content.includes('AppNavigator')) {
            console.log('❌ AppNavigator not used in App.tsx');
        } else {
            console.log('✅ AppNavigator properly used in App.tsx');
        }
    }
}

// Provide solutions
function provideSolutions() {
    console.log('\n💡 Common solutions for React Native errors:');
    console.log('');
    console.log('1. Clear Metro cache:');
    console.log('   npx react-native start --reset-cache');
    console.log('');
    console.log('2. Clean and rebuild:');
    console.log('   cd android && ./gradlew clean && cd ..');
    console.log('   npx react-native run-android');
    console.log('');
    console.log('3. Clear node modules:');
    console.log('   rm -rf node_modules');
    console.log('   npm install');
    console.log('');
    console.log('4. Reset React Native:');
    console.log('   npx react-native start --reset-cache');
    console.log('   npx react-native run-android');
    console.log('');
    console.log('5. Check for specific errors:');
    console.log('   - Look at Metro bundler console');
    console.log('   - Check Android Studio logcat');
    console.log('   - Verify all imports are correct');
    console.log('');
    console.log('6. If login screen not showing:');
    console.log('   node clear-auth-storage.js');
    console.log('   (Then restart the app)');
}

// Run all checks
checkCommonIssues();
checkErrorPatterns();
provideSolutions();

console.log('\n🎯 Next steps:');
console.log('1. Fix any issues found above');
console.log('2. Clear Metro cache and rebuild');
console.log('3. Test login functionality');
console.log('4. Check console logs for specific errors');