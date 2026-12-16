#!/bin/bash

# ============================================
# pixelRise Automated Deployment Script
# For: Hostinger VPS at 201.18.199.107
# ============================================

set -e

echo ""
echo "╔════════════════════════════════════════════╗"
echo "║   🚀 pixelRise Deployment Started 🚀      ║"
echo "╚════════════════════════════════════════════╝"
echo ""

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# ============================================
# 1. CLONE/PULL REPOSITORY
# ============================================
echo -e "${BLUE}Step 1: Preparing repository${NC}"
cd /home

if [ -d "pixelRise" ]; then
    echo -e "${YELLOW}  ⓘ pixelRise directory exists, pulling latest...${NC}"
    cd pixelRise
    git pull origin main
    cd ..
else
    echo -e "${YELLOW}  📥 Cloning pixelRise from GitHub...${NC}"
    git clone https://github.com/rajeev101/pixeol.git pixelRise
fi

cd pixelRise
echo -e "${GREEN}  ✓ Repository ready${NC}"
echo ""

# ============================================
# 2. INSTALL DEPENDENCIES
# ============================================
echo -e "${BLUE}Step 2: Installing dependencies${NC}"
echo -e "${YELLOW}  📦 Running npm install...${NC}"
npm install --force > /dev/null 2>&1 || npm install
echo -e "${GREEN}  ✓ Dependencies installed${NC}"
echo ""

# ============================================
# 3. BUILD APPLICATION
# ============================================
echo -e "${BLUE}Step 3: Building application${NC}"
echo -e "${YELLOW}  🔨 Compiling Next.js...${NC}"
npm run build
echo -e "${GREEN}  ✓ Build completed${NC}"
echo ""

# ============================================
# 4. CREATE PM2 CONFIGURATION
# ============================================
echo -e "${BLUE}Step 4: Creating PM2 configuration${NC}"

cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [
    {
      name: 'pixelRise',
      script: 'npm',
      args: 'run start',
      cwd: '/home/pixelRise',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3001
      },
      error_file: '/var/log/pm2/pixelRise-error.log',
      out_file: '/var/log/pm2/pixelRise-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      autorestart: true,
      max_memory_restart: '500M',
      watch: false,
      max_restarts: 10,
      min_uptime: '10s',
      listen_timeout: 3000
    }
  ]
};
EOF

echo -e "${GREEN}  ✓ PM2 configuration created${NC}"
echo ""

# ============================================
# 5. MANAGE PM2 PROCESS
# ============================================
echo -e "${BLUE}Step 5: Starting application with PM2${NC}"
echo -e "${YELLOW}  🛑 Stopping old process (if exists)...${NC}"
pm2 delete pixelRise 2>/dev/null || true

echo -e "${YELLOW}  ✨ Starting new process...${NC}"
pm2 start ecosystem.config.js

echo -e "${YELLOW}  💾 Saving PM2 configuration...${NC}"
pm2 save
pm2 startup systemd -u root --hp /root > /dev/null 2>&1 || true

echo -e "${GREEN}  ✓ Application started${NC}"
echo ""

# ============================================
# 6. VERIFY DEPLOYMENT
# ============================================
echo -e "${BLUE}Step 6: Verifying deployment${NC}"
echo ""

echo -e "${YELLOW}  Process Status:${NC}"
pm2 status | head -20

echo ""
echo -e "${YELLOW}  Port Status:${NC}"
netstat -tlnp 2>/dev/null | grep -E ':(3000|3001|80|443)' || echo "  (Will be available shortly)"

echo ""

# ============================================
# 7. DISPLAY NEXT STEPS
# ============================================
echo -e "${GREEN}╔════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║   ✅ Deployment Complete! ✅             ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════╝${NC}"
echo ""

echo -e "${YELLOW}📊 Application Status:${NC}"
echo -e "  ${BLUE}Application:${NC} pixelRise"
echo -e "  ${BLUE}Port:${NC} 3001"
echo -e "  ${BLUE}Environment:${NC} production"
echo -e "  ${BLUE}Status:${NC} $(pm2 show pixelRise 2>/dev/null | grep 'status' | head -1 | awk '{print $NF}' || echo 'starting...')"
echo ""

echo -e "${YELLOW}🌐 Access URLs:${NC}"
echo -e "  ${BLUE}Local:${NC} http://localhost:3001"
echo -e "  ${BLUE}VPS IP:${NC} http://201.18.199.107:3001"
echo -e "  ${BLUE}HTTPS:${NC} https://201.18.199.107 (after SSL setup)"
echo ""

echo -e "${YELLOW}📋 Next Steps:${NC}"
echo -e "  1. Configure Nginx reverse proxy"
echo -e "  2. Set up SSL certificate (certbot)"
echo -e "  3. Test both applications (pixelRise + mapawallet)"
echo -e "  4. Monitor with: ${BLUE}pm2 logs pixelRise${NC}"
echo ""

echo -e "${YELLOW}📚 Useful Commands:${NC}"
echo -e "  View logs:        ${BLUE}pm2 logs pixelRise${NC}"
echo -e "  Restart app:      ${BLUE}pm2 restart pixelRise${NC}"
echo -e "  Reload (zero-dw): ${BLUE}pm2 reload pixelRise${NC}"
echo -e "  Stop app:         ${BLUE}pm2 stop pixelRise${NC}"
echo -e "  Remove app:       ${BLUE}pm2 delete pixelRise${NC}"
echo -e "  Monitor:          ${BLUE}pm2 monit${NC}"
echo ""

echo -e "${GREEN}🎉 pixelRise is deployed and running!${NC}"
echo ""
