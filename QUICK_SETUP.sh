#!/bin/bash
# Quick Setup Script - Automated Config Helper
# Usage: bash QUICK_SETUP.sh

echo "🚀 Tiket Event Mobile App - Quick Setup"
echo "========================================"
echo ""

# Detect OS
if [[ "$OSTYPE" == "msys" || "$OSTYPE" == "win32" ]]; then
    OS="Windows"
    IPCONFIG_CMD="ipconfig"
elif [[ "$OSTYPE" == "darwin"* ]]; then
    OS="macOS"
    IPCONFIG_CMD="ifconfig | grep 'inet ' | grep -v 127.0.0.1 | awk '{print \$2}' | head -1"
else
    OS="Linux"
    IPCONFIG_CMD="hostname -I | awk '{print \$1}'"
fi

echo "Detected OS: $OS"
echo ""

# Menu
echo "Choose your setup:"
echo "1) Android Emulator (10.0.2.2)"
echo "2) Physical Device (auto-detect IP)"
echo "3) ngrok Tunnel"
echo "4) Manual Entry"
echo ""

read -p "Enter choice (1-4): " CHOICE

case $CHOICE in
    1)
        BASE_URL="http://10.0.2.2:8000/api"
        echo "✅ Using Android Emulator: $BASE_URL"
        ;;
    2)
        echo "🔍 Detecting IP address..."
        if [[ "$OS" == "Windows" ]]; then
            # Windows - find IPv4
            IP=$(ipconfig | grep -A 1 "Ethernet adapter" | grep "IPv4" | head -1 | awk '{print $NF}')
        else
            IP=$(eval $IPCONFIG_CMD)
        fi
        
        if [ -z "$IP" ]; then
            echo "❌ Could not auto-detect IP"
            echo "Run: ipconfig (Windows) or ifconfig (Mac/Linux)"
            read -p "Enter IP manually: " IP
        fi
        
        BASE_URL="http://$IP:8000/api"
        echo "✅ Using Physical Device: $BASE_URL"
        echo ""
        echo "⚠️  Verify from device browser:"
        echo "   http://$IP:8000/api/events"
        ;;
    3)
        read -p "Enter ngrok URL (https://xxx.ngrok.io): " NGROK_URL
        BASE_URL="${NGROK_URL}/api"
        echo "✅ Using ngrok: $BASE_URL"
        ;;
    4)
        read -p "Enter full BASE_URL: " BASE_URL
        echo "✅ Using: $BASE_URL"
        ;;
    *)
        echo "❌ Invalid choice"
        exit 1
        ;;
esac

echo ""
echo "📝 Updating src/constants/config.ts..."
echo ""

# Create config file
CONFIG_FILE="src/constants/config.ts"

if [ -f "$CONFIG_FILE" ]; then
    # Backup original
    cp "$CONFIG_FILE" "${CONFIG_FILE}.backup"
    echo "📦 Backup created: ${CONFIG_FILE}.backup"
fi

# Update config
cat > "$CONFIG_FILE" << EOF
// API Configuration
export const API_CONFIG = {
    // Updated: $(date)
    BASE_URL: '$BASE_URL',
    TIMEOUT: 30000,
};

// App Configuration
export const APP_CONFIG = {
    APP_NAME: 'Tiket Event',
    VERSION: '1.0.0',
};
EOF

echo "✅ Config updated!"
echo ""
echo "📋 Updated Configuration:"
echo "   BASE_URL: $BASE_URL"
echo ""

# Next steps
echo "🚀 Next Steps:"
echo ""
echo "1. Start Backend:"
echo "   cd /path/to/backend"
echo "   php artisan serve"
echo ""
echo "2. Start Mobile App:"
echo "   cd Tfrontend"
echo "   npm install"
echo "   npm run android"
echo ""
echo "3. Test:"
echo "   • Register new account"
echo "   • Login with credentials"
echo "   • See events on home screen"
echo ""
echo "✨ Done!"
