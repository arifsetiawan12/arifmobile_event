#!/usr/bin/env node

/**
 * Quick script to update API URL in the app
 * Usage: 
 *   node update-ngrok.js https://your-ngrok-url.ngrok-free.dev
 *   node update-ngrok.js http://192.168.1.35:8000
 */

const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
if (args.length === 0) {
    console.log('❌ Please provide the API URL');
    console.log('Usage: node update-ngrok.js http://192.168.1.35:8000');
    console.log('   or: node update-ngrok.js https://your-ngrok-url.ngrok-free.dev');
    process.exit(1);
}

const newApiUrl = args[0];

// Validate URL
if (!newApiUrl.startsWith('http://') && !newApiUrl.startsWith('https://')) {
    console.log('❌ Invalid URL. Must start with http:// or https://');
    process.exit(1);
}

// Update config.ts
const configPath = path.join(__dirname, 'src', 'constants', 'config.ts');
let configContent = fs.readFileSync(configPath, 'utf8');

// Replace the BASE_URL
configContent = configContent.replace(
    /BASE_URL: '[^']*'/,
    `BASE_URL: '${newApiUrl}/api'`
);

fs.writeFileSync(configPath, configContent);

// Update networkUtils.ts
const networkUtilsPath = path.join(__dirname, 'src', 'utils', 'networkUtils.ts');
let networkContent = fs.readFileSync(networkUtilsPath, 'utf8');

// Replace the fetch URL
networkContent = networkContent.replace(
    /fetch\('[^']*'/,
    `fetch('${newApiUrl}/'`
);

fs.writeFileSync(networkUtilsPath, networkContent);

console.log('✅ Successfully updated API URL to:', newApiUrl);
console.log('📱 Restart your React Native app to apply changes');
console.log('🔄 Run: npx react-native start --reset-cache');