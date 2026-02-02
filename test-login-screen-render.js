// This is a simple test to check if all imports in LoginScreen are working
const fs = require('fs');
const path = require('path');

function checkLoginScreenDependencies() {
    console.log('🔍 Checking LoginScreen Dependencies...\n');
    
    const loginScreenPath = path.join(__dirname, 'src', 'screens', 'LoginScreen.tsx');
    
    if (!fs.existsSync(loginScreenPath)) {
        console.error('❌ LoginScreen.tsx not found!');
        return;
    }
    
    const loginScreenContent = fs.readFileSync(loginScreenPath, 'utf8');
    
    // Check for required imports
    const requiredImports = [
        'react-native-linear-gradient',
        '../api/auth',
        '../context/AuthContext',
        '../components/SuccessModal',
        '../types'
    ];
    
    console.log('1️⃣ Checking imports...');
    requiredImports.forEach(importPath => {
        if (loginScreenContent.includes(importPath)) {
            console.log(`   ✅ ${importPath}`);
        } else {
            console.log(`   ❌ ${importPath} - MISSING`);
        }
    });
    
    // Check for required files
    console.log('\n2️⃣ Checking required files exist...');
    const requiredFiles = [
        'src/api/auth.ts',
        'src/context/AuthContext.tsx',
        'src/components/SuccessModal.tsx',
        'src/types/index.ts'
    ];
    
    requiredFiles.forEach(filePath => {
        if (fs.existsSync(path.join(__dirname, filePath))) {
            console.log(`   ✅ ${filePath}`);
        } else {
            console.log(`   ❌ ${filePath} - MISSING`);
        }
    });
    
    // Check for potential syntax issues
    console.log('\n3️⃣ Checking for potential issues...');
    
    if (loginScreenContent.includes('export default LoginScreen')) {
        console.log('   ✅ Default export found');
    } else {
        console.log('   ❌ Default export missing');
    }
    
    if (loginScreenContent.includes('const LoginScreen: React.FC')) {
        console.log('   ✅ Component definition found');
    } else {
        console.log('   ❌ Component definition missing');
    }
    
    if (loginScreenContent.includes('useAuth()')) {
        console.log('   ✅ useAuth hook used');
    } else {
        console.log('   ❌ useAuth hook not used');
    }
    
    console.log('\n4️⃣ Checking AppNavigator integration...');
    const appNavigatorPath = path.join(__dirname, 'src', 'navigation', 'AppNavigator.tsx');
    
    if (fs.existsSync(appNavigatorPath)) {
        const appNavigatorContent = fs.readFileSync(appNavigatorPath, 'utf8');
        
        if (appNavigatorContent.includes('LoginScreen')) {
            console.log('   ✅ LoginScreen imported in AppNavigator');
        } else {
            console.log('   ❌ LoginScreen not imported in AppNavigator');
        }
        
        if (appNavigatorContent.includes('name="Login"')) {
            console.log('   ✅ Login route defined');
        } else {
            console.log('   ❌ Login route not defined');
        }
        
        if (appNavigatorContent.includes('!isAuthenticated')) {
            console.log('   ✅ Authentication check found');
        } else {
            console.log('   ❌ Authentication check missing');
        }
    } else {
        console.log('   ❌ AppNavigator.tsx not found');
    }
    
    console.log('\n📊 Summary:');
    console.log('   • LoginScreen file: ✅ Exists');
    console.log('   • Required imports: Check above');
    console.log('   • Component structure: Check above');
    console.log('   • Navigation integration: Check above');
    
    console.log('\n💡 If login screen is not displaying:');
    console.log('   1. Check if AuthContext.isAuthenticated is false');
    console.log('   2. Verify AppNavigator renders Login screen when not authenticated');
    console.log('   3. Check for any console errors in React Native');
    console.log('   4. Ensure all dependencies are installed (react-native-linear-gradient, etc.)');
    console.log('   5. Try clearing AsyncStorage to force logout state');
}

checkLoginScreenDependencies();