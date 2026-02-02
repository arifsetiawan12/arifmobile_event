#!/usr/bin/env node

/**
 * Test Banner Update
 * Verifies that the banner images have been updated to use local assets
 */

const fs = require('fs');
const path = require('path');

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

function testBannerUpdate() {
    log('cyan', '🧪 TESTING BANNER UPDATE');
    log('cyan', '='.repeat(30));
    
    const results = {
        passed: 0,
        failed: 0,
        tests: []
    };
    
    // Test 1: Check if CustomerHomeScreen.tsx exists
    log('blue', '\n1️⃣ Checking CustomerHomeScreen.tsx file...');
    const customerHomeScreenPath = path.join(__dirname, 'src/screens/CustomerHomeScreen.tsx');
    
    if (fs.existsSync(customerHomeScreenPath)) {
        log('green', '✅ CustomerHomeScreen.tsx exists');
        results.passed++;
        results.tests.push({ name: 'File Exists', status: 'PASSED' });
    } else {
        log('red', '❌ CustomerHomeScreen.tsx not found');
        results.failed++;
        results.tests.push({ name: 'File Exists', status: 'FAILED' });
        return results;
    }
    
    // Test 2: Check if banner images exist in assets
    log('blue', '\n2️⃣ Checking banner image files...');
    const imageFiles = ['1.jpeg', '2.jpeg', '3.jpeg'];
    let allImagesExist = true;
    
    imageFiles.forEach((imageFile, index) => {
        const imagePath = path.join(__dirname, 'assets/images', imageFile);
        if (fs.existsSync(imagePath)) {
            log('green', `✅ ${imageFile} exists in assets/images`);
        } else {
            log('red', `❌ ${imageFile} not found in assets/images`);
            allImagesExist = false;
        }
    });
    
    if (allImagesExist) {
        results.passed++;
        results.tests.push({ name: 'Banner Images Exist', status: 'PASSED' });
    } else {
        results.failed++;
        results.tests.push({ name: 'Banner Images Exist', status: 'FAILED' });
    }
    
    // Test 3: Check if banner implementation uses local images
    log('blue', '\n3️⃣ Checking banner implementation...');
    try {
        const fileContent = fs.readFileSync(customerHomeScreenPath, 'utf8');
        
        // Check for require statements for local images
        const hasRequire1 = fileContent.includes("require('../../assets/images/1.jpeg')");
        const hasRequire2 = fileContent.includes("require('../../assets/images/2.jpeg')");
        const hasRequire3 = fileContent.includes("require('../../assets/images/3.jpeg')");
        
        if (hasRequire1 && hasRequire2 && hasRequire3) {
            log('green', '✅ All banner images use local require() statements');
            results.passed++;
            results.tests.push({ name: 'Local Image Require', status: 'PASSED' });
        } else {
            log('red', '❌ Not all banner images use local require() statements');
            log('white', `   - 1.jpeg: ${hasRequire1 ? '✅' : '❌'}`);
            log('white', `   - 2.jpeg: ${hasRequire2 ? '✅' : '❌'}`);
            log('white', `   - 3.jpeg: ${hasRequire3 ? '✅' : '❌'}`);
            results.failed++;
            results.tests.push({ name: 'Local Image Require', status: 'FAILED' });
        }
        
        // Check that old Unsplash URLs are removed
        const hasUnsplashUrls = fileContent.includes('images.unsplash.com');
        if (!hasUnsplashUrls) {
            log('green', '✅ Old Unsplash URLs removed');
            results.passed++;
            results.tests.push({ name: 'Remove Old URLs', status: 'PASSED' });
        } else {
            log('red', '❌ Old Unsplash URLs still present');
            results.failed++;
            results.tests.push({ name: 'Remove Old URLs', status: 'FAILED' });
        }
        
        // Check that Image source uses direct reference (not URI)
        const hasDirectSource = fileContent.includes('source={banner.image}');
        const hasUriSource = fileContent.includes('source={{ uri: banner.image }}');
        
        if (hasDirectSource && !hasUriSource) {
            log('green', '✅ Image source uses direct reference for local images');
            results.passed++;
            results.tests.push({ name: 'Direct Image Source', status: 'PASSED' });
        } else {
            log('red', '❌ Image source not properly updated for local images');
            results.failed++;
            results.tests.push({ name: 'Direct Image Source', status: 'FAILED' });
        }
        
    } catch (error) {
        log('red', '❌ Error reading CustomerHomeScreen.tsx:', error.message);
        results.failed++;
        results.tests.push({ name: 'File Reading', status: 'FAILED', error: error.message });
    }
    
    // Test 4: Check modernBanners array structure
    log('blue', '\n4️⃣ Checking modernBanners array structure...');
    try {
        const fileContent = fs.readFileSync(customerHomeScreenPath, 'utf8');
        
        if (fileContent.includes('const modernBanners = [')) {
            log('green', '✅ modernBanners array found');
            results.passed++;
            results.tests.push({ name: 'ModernBanners Array', status: 'PASSED' });
        } else {
            log('red', '❌ modernBanners array not found');
            results.failed++;
            results.tests.push({ name: 'ModernBanners Array', status: 'FAILED' });
        }
        
    } catch (error) {
        log('red', '❌ Error checking modernBanners array:', error.message);
        results.failed++;
        results.tests.push({ name: 'ModernBanners Array', status: 'FAILED' });
    }
    
    // Final Results
    log('cyan', '\n📊 TEST RESULTS SUMMARY');
    log('cyan', '='.repeat(30));
    log('green', `✅ Passed: ${results.passed}`);
    log('red', `❌ Failed: ${results.failed}`);
    log('white', `📋 Total: ${results.tests.length}`);
    
    const successRate = Math.round((results.passed / results.tests.length) * 100);
    log('cyan', `🎯 Success Rate: ${successRate}%`);
    
    if (successRate >= 90) {
        log('green', '\n🎉 OVERALL STATUS: EXCELLENT - Banner update successful!');
    } else if (successRate >= 70) {
        log('yellow', '\n⚠️ OVERALL STATUS: GOOD - Minor issues found');
    } else {
        log('red', '\n🚨 OVERALL STATUS: NEEDS WORK - Major issues remain');
    }
    
    // Detailed test results
    log('cyan', '\n📋 DETAILED RESULTS:');
    results.tests.forEach((test, index) => {
        const status = test.status === 'PASSED' ? '✅' : '❌';
        log('white', `${index + 1}. ${status} ${test.name}`);
        if (test.error) {
            log('red', `   Error: ${test.error}`);
        }
    });
    
    // Banner information
    log('cyan', '\n🖼️ BANNER CONFIGURATION:');
    log('white', '1. Banner 1: assets/images/1.jpeg - Konser Spektakuler 2025');
    log('white', '2. Banner 2: assets/images/2.jpeg - Innovation Summit');
    log('white', '3. Banner 3: assets/images/3.jpeg - Modern Art Gallery');
    
    return results;
}

// Run the test
if (require.main === module) {
    const results = testBannerUpdate();
    
    log('cyan', '\n🏁 Banner update test completed');
    
    // Exit with appropriate code
    if (results.failed === 0) {
        process.exit(0);
    } else {
        process.exit(1);
    }
}

module.exports = { testBannerUpdate };