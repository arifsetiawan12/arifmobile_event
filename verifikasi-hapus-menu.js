#!/usr/bin/env node

/**
 * Verifikasi Penghapusan Menu ProfileScreen
 * Memastikan menu Balance, Game History, Friends, Need help, Privacy Policy sudah dihapus
 */

const fs = require('fs');

console.log('🔍 VERIFIKASI PENGHAPUSAN MENU PROFILESCREEN');
console.log('===========================================');

try {
    const profileContent = fs.readFileSync('src/screens/ProfileScreen.tsx', 'utf8');
    
    // Cek menu yang harus dihapus
    const hasBalance = profileContent.includes('Balance');
    const hasGameHistory = profileContent.includes('Game History');
    const hasFriends = profileContent.includes('Friends');
    const hasNeedHelp = profileContent.includes('Need help');
    const hasPrivacyPolicy = profileContent.includes('Privacy Policy');
    const hasSupportSection = profileContent.includes('Support');
    
    console.log('\n📋 MENU YANG HARUS DIHAPUS:');
    console.log(`❌ Balance: ${hasBalance ? 'MASIH ADA' : 'BERHASIL DIHAPUS'}`);
    console.log(`❌ Game History: ${hasGameHistory ? 'MASIH ADA' : 'BERHASIL DIHAPUS'}`);
    console.log(`❌ Friends: ${hasFriends ? 'MASIH ADA' : 'BERHASIL DIHAPUS'}`);
    console.log(`❌ Need help: ${hasNeedHelp ? 'MASIH ADA' : 'BERHASIL DIHAPUS'}`);
    console.log(`❌ Privacy Policy: ${hasPrivacyPolicy ? 'MASIH ADA' : 'BERHASIL DIHAPUS'}`);
    console.log(`❌ Support Section: ${hasSupportSection ? 'MASIH ADA' : 'BERHASIL DIHAPUS'}`);
    
    // Cek menu yang harus tetap ada
    const hasEditProfile = profileContent.includes('Edit Profile');
    const hasSettings = profileContent.includes('Settings');
    const hasGeneral = profileContent.includes('General');
    
    console.log('\n✅ MENU YANG HARUS TETAP ADA:');
    console.log(`✅ General Section: ${hasGeneral ? 'ADA' : 'HILANG'}`);
    console.log(`✅ Edit Profile: ${hasEditProfile ? 'ADA' : 'HILANG'}`);
    console.log(`✅ Settings: ${hasSettings ? 'ADA' : 'HILANG'}`);
    
    // Hasil akhir
    const menuDihapus = !hasBalance && !hasGameHistory && !hasFriends && !hasNeedHelp && !hasPrivacyPolicy && !hasSupportSection;
    const menuTetapAda = hasEditProfile && hasSettings && hasGeneral;
    
    console.log('\n🎯 HASIL VERIFIKASI:');
    if (menuDihapus && menuTetapAda) {
        console.log('✅ BERHASIL! Semua menu yang diminta sudah dihapus');
        console.log('✅ Menu penting (Edit Profile, Settings) tetap ada');
        console.log('✅ Section General masih ada');
    } else {
        console.log('❌ Ada yang perlu diperbaiki');
        if (!menuDihapus) {
            console.log('   - Masih ada menu yang belum dihapus');
        }
        if (!menuTetapAda) {
            console.log('   - Ada menu penting yang hilang');
        }
    }
    
    console.log('\n📱 STRUKTUR MENU SAAT INI:');
    console.log('• Header: Profile dengan ID pengguna');
    console.log('• Foto profil dengan nama dan email');
    console.log('• Badge: Event Enthusiast');
    console.log('• General Section:');
    console.log('  - Edit Profile (dengan ikon ungu)');
    console.log('  - Settings (dengan ikon abu-abu)');
    console.log('• Change Password Section (dapat dilipat)');
    console.log('• Log Out button');
    
} catch (error) {
    console.log('❌ Error:', error.message);
}

console.log('\n🏁 Verifikasi selesai!');