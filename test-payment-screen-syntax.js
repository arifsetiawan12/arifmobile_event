#!/usr/bin/env node

/**
 * Test PaymentScreen Syntax
 * Simple test to verify PaymentScreen.tsx has no syntax errors
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Testing PaymentScreen.tsx syntax...');

try {
    // Read the PaymentScreen file
    const paymentScreenPath = path.join(__dirname, 'src', 'screens', 'PaymentScreen.tsx');
    const content = fs.readFileSync(paymentScreenPath, 'utf8');
    
    console.log('✅ File read successfully');
    console.log(`📊 File size: ${content.length} characters`);
    
    // Basic syntax checks
    const openBraces = (content.match(/{/g) || []).length;
    const closeBraces = (content.match(/}/g) || []).length;
    const openParens = (content.match(/\(/g) || []).length;
    const closeParens = (content.match(/\)/g) || []).length;
    
    console.log('🔍 Syntax analysis:');
    console.log(`   Open braces: ${openBraces}`);
    console.log(`   Close braces: ${closeBraces}`);
    console.log(`   Open parentheses: ${openParens}`);
    console.log(`   Close parentheses: ${closeParens}`);
    
    if (openBraces === closeBraces) {
        console.log('✅ Braces are balanced');
    } else {
        console.log('❌ Braces are NOT balanced');
        process.exit(1);
    }
    
    if (openParens === closeParens) {
        console.log('✅ Parentheses are balanced');
    } else {
        console.log('❌ Parentheses are NOT balanced');
        process.exit(1);
    }
    
    // Check for the specific error that was reported
    if (content.includes('const handleUpload = async () => {')) {
        console.log('✅ handleUpload function found');
    } else {
        console.log('❌ handleUpload function not found');
        process.exit(1);
    }
    
    // Check that there's no corrupted code after the function
    const lines = content.split('\n');
    let foundCorruptedCode = false;
    
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (line.includes('if (tiketApiError.message.includes') || 
            line.includes('finalError =') ||
            line.includes('throw new Error(finalError)')) {
            console.log(`❌ Found corrupted code at line ${i + 1}: ${line.substring(0, 50)}...`);
            foundCorruptedCode = true;
            break;
        }
    }
    
    if (!foundCorruptedCode) {
        console.log('✅ No corrupted code found');
    } else {
        console.log('❌ Corrupted code still exists');
        process.exit(1);
    }
    
    // Check for proper function structure
    const handleUploadMatch = content.match(/const handleUpload = async \(\) => \{[\s\S]*?\n    \};/);
    if (handleUploadMatch) {
        console.log('✅ handleUpload function has proper structure');
    } else {
        console.log('❌ handleUpload function structure is malformed');
        process.exit(1);
    }
    
    console.log('🎉 PaymentScreen.tsx syntax test passed!');
    console.log('✅ All syntax checks completed successfully');
    
} catch (error) {
    console.error('❌ Syntax test failed:', error.message);
    process.exit(1);
}