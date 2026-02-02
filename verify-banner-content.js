#!/usr/bin/env node

const fs = require('fs');

console.log('🔍 Verifying banner content...');

const content = fs.readFileSync('src/screens/CustomerHomeScreen.tsx', 'utf8');

// Check for Unsplash URLs
const unsplashMatches = content.match(/https:\/\/images\.unsplash\.com/g);
console.log('Unsplash URLs found:', unsplashMatches ? unsplashMatches.length : 0);

// Check for require statements
const requireMatches = content.match(/require\('\.\.\/\.\.\/assets\/images\/[123]\.jpeg'\)/g);
console.log('Local require statements found:', requireMatches ? requireMatches.length : 0);

// Check for direct source usage
const directSource = content.includes('source={banner.image}');
const uriSource = content.includes('source={{ uri: banner.image }}');
console.log('Direct source usage:', directSource);
console.log('URI source usage:', uriSource);

// Show the modernBanners section
const modernBannersMatch = content.match(/const modernBanners = \[([\s\S]*?)\];/);
if (modernBannersMatch) {
    console.log('\n📋 Current modernBanners array:');
    console.log('const modernBanners = [' + modernBannersMatch[1] + '];');
}

console.log('\n✅ Verification complete');