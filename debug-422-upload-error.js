#!/usr/bin/env node

/**
 * Debug Script: 422 Upload Error Analysis
 * 
 * This script helps debug the 422 "Unprocessable Entity" error
 * by analyzing the upload implementation and database structure.
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Debugging 422 Upload Error...\n');

// Database structure analysis based on the images provided
console.log('📊 Database Structure Analysis:');
console.log('✅ Table: tikets');
console.log('   - bukti_transfer (varchar 255) ✓');
console.log('   - status_pembayaran (enum: pending, paid, etc.)');
console.log('   - status_tiket (enum: pending, active, used, etc.)');
console.log();
console.log('✅ Table: pemesanans');
console.log('   - NO bukti_transfer field ❌');
console.log('   - This means upload MUST go to tikets table, not pemesanans');
console.log();

// Check current implementation
console.log('🔧 Current Implementation Check:');

try {
    const paymentScreenPath = path.join(process.cwd(), 'src/screens/PaymentScreen.tsx');
    const paymentScreenContent = fs.readFileSync(paymentScreenPath, 'utf8');
    
    console.log('📱 PaymentScreen.tsx:');
    
    // Check if we're getting ticket ID correctly
    if (paymentScreenContent.includes('orderData?.tikets?.[0]?.id')) {
        console.log('   ✅ Getting ticket ID from tikets array');
    } else {
        console.log('   ❌ Not getting ticket ID from tikets array');
    }
    
    // Check FormData field name
    if (paymentScreenContent.includes("formData.append('bukti_transfer'")) {
        console.log('   ✅ Using correct field name: bukti_transfer');
    } else {
        console.log('   ❌ Wrong field name in FormData');
    }
    
    // Check error handling
    if (paymentScreenContent.includes('error?.response?.status === 422')) {
        console.log('   ✅ Has 422 error handling');
    } else {
        console.log('   ❌ No 422 error handling');
    }
    
} catch (error) {
    console.log('   ❌ Error reading PaymentScreen.tsx:', error.message);
}

console.log();

try {
    const apiPath = path.join(process.cwd(), 'src/api/tiket.ts');
    const apiContent = fs.readFileSync(apiPath, 'utf8');
    
    console.log('🔌 tiket.ts API:');
    
    // Check endpoint
    if (apiContent.includes('/tiket/${id}/upload-bukti')) {
        console.log('   ✅ Using correct endpoint: /tiket/{id}/upload-bukti');
    } else {
        console.log('   ❌ Wrong endpoint');
    }
    
    // Check error logging
    if (apiContent.includes('console.error') && apiContent.includes('Response Data')) {
        console.log('   ✅ Has detailed error logging');
    } else {
        console.log('   ❌ No detailed error logging');
    }
    
} catch (error) {
    console.log('   ❌ Error reading tiket.ts:', error.message);
}

console.log();

// Common 422 causes and solutions
console.log('🚨 Common 422 Error Causes & Solutions:');
console.log();

console.log('1️⃣ FIELD NAME MISMATCH');
console.log('   Problem: Backend expects "bukti_transfer", frontend sends different name');
console.log('   Solution: ✅ formData.append("bukti_transfer", file)');
console.log();

console.log('2️⃣ WRONG TABLE/ENDPOINT');
console.log('   Problem: Sending to pemesanans table (no bukti_transfer field)');
console.log('   Solution: ✅ Must send to tikets table via /tiket/{id}/upload-bukti');
console.log();

console.log('3️⃣ FILE FORMAT ISSUES');
console.log('   Problem: Backend validation rejects file type/size');
console.log('   Solution: Check Laravel validation rules in backend');
console.log();

console.log('4️⃣ MISSING REQUIRED FIELDS');
console.log('   Problem: Backend expects additional fields');
console.log('   Solution: Check backend controller requirements');
console.log();

console.log('5️⃣ CONTENT-TYPE HEADER');
console.log('   Problem: Manually setting wrong Content-Type');
console.log('   Solution: ✅ Let axios handle FormData headers automatically');
console.log();

// Debug steps
console.log('🔍 Debug Steps to Follow:');
console.log('1. Check console logs for detailed error response');
console.log('2. Verify ticket ID is from tikets table, not pemesanans');
console.log('3. Confirm FormData uses "bukti_transfer" field name');
console.log('4. Check backend Laravel validation rules');
console.log('5. Test with small JPEG file first');
console.log();

console.log('📝 Next Actions:');
console.log('1. Run the app and try upload');
console.log('2. Check console for detailed 422 error response');
console.log('3. Compare with backend validation requirements');
console.log('4. Adjust FormData structure if needed');
console.log();

console.log('🎯 Expected Console Output:');
console.log('   🔍 Debug order data structure: {...}');
console.log('   ✅ Found ticket ID from tikets array: 123');
console.log('   📤 FormData created with bukti_transfer field');
console.log('   📁 File details: {uri, type, name}');
console.log('   ❌ Upload failed with error: 422');
console.log('   📥 Response Data: {detailed Laravel validation errors}');
console.log();

console.log('🚀 Ready to debug! Try uploading and check the console logs.');