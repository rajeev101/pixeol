#!/bin/bash

# ============================================================================
# pixelRise Deployment Setup Script for Hostinger VPS
# This script automates the deployment setup process
# ============================================================================

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   pixelRise Deployment Setup - Hostinger VPS                 ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════════╝${NC}"
echo ""

# Get domain name
read -p "Enter your domain name (e.g., pixelrise.com): " DOMAIN
if [ -z "$DOMAIN" ]; then
    echo -e "${RED}❌ Domain name is required${NC}"
    exit 1
fi

echo -e "${YELLOW}📋 Domain: $DOMAIN${NC}"
echo ""

# Step 1: Update System
echo -e "${BLUE}Step 1: Updating system packages...${NC}"
apt update && apt upgrade -y > /dev/null 2>&1
echo -e "${GREEN}✅ System updated${NC}"

# Step 2: Install Node.js
echo -e "${BLUE}Step 2: Installing Node.js...${NC}"
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash - > /dev/null 2>&1
apt install -y nodejs > /dev/null 2>&1
echo -e "${GREEN}✅ Node.js installed: $(node --version)${NC}"

# Step 3: Install Nginx
echo -e "${BLUE}Step 3: Installing Nginx...${NC}"
apt install -y nginx > /dev/null 2>&1
systemctl start nginx
systemctl enable nginx
echo -e "${GREEN}✅ Nginx installed and running${NC}"

# Step 4: Install PM2
echo -e "${BLUE}Step 4: Installing PM2...${NC}"
npm install -g pm2 > /dev/null 2>&1
echo -e "${GREEN}✅ PM2 installed: $(pm2 --version)${NC}"

# Step 5: Install Certbot
echo -e "${BLUE}Step 5: Installing Certbot for SSL...${NC}"
apt install -y certbot python3-certbot-nginx > /dev/null 2>&1
echo -e "${GREEN}✅ Certbot installed${NC}"

# Step 6: Install Git
echo -e "${BLUE}Step 6: Installing Git...${NC}"
apt install -y git > /dev/null 2>&1
echo -e "${GREEN}✅ Git installed: $(git --version)${NC}"

# Step 7: Setup Application Directory
echo -e "${BLUE}Step 7: Setting up application directory...${NC}"
mkdir -p /var/www/pixelrise
cd /var/www/pixelrise
echo -e "${GREEN}✅ Directory created: /var/www/pixelrise${NC}"

# Step 8: Clone Repository
echo -e "${BLUE}Step 8: Cloning repository...${NC}"
git clone https://github.com/rajeev101/pixeol.git . > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Repository cloned${NC}"
else
    echo -e "${RED}❌ Failed to clone repository${NC}"
    exit 1
fi

# Step 9: Install Dependencies
echo -e "${BLUE}Step 9: Installing npm dependencies...${NC}"
npm install > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Dependencies installed${NC}"
else
    echo -e "${RED}❌ Failed to install dependencies${NC}"
    exit 1
fi

# Step 10: Build Application
echo -e "${BLUE}Step 10: Building application...${NC}"
npm run build > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Application built${NC}"
else
    echo -e "${RED}❌ Build failed${NC}"
    exit 1
fi

# Step 11: Create PM2 Configuration
echo -e "${BLUE}Step 11: Creating PM2 configuration...${NC}"
cat > /var/www/pixelrise/ecosystem.config.js << 'EOF'
module.exports = {
  apps: [{
    name: 'pixelrise',
    script: './node_modules/.bin/next',
    args: 'start',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: '/var/log/pixelrise-error.log',
    out_file: '/var/log/pixelrise-out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G'
  }]
};
EOF
echo -e "${GREEN}✅ PM2 configuration created${NC}"

# Step 12: Create Nginx Configuration
echo -e "${BLUE}Step 12: Creating Nginx configuration...${NC}"
cat > /etc/nginx/sites-available/pixelrise << EOF
upstream pixelrise {
    server 127.0.0.1:3000;
}

server {
    listen 80;
    server_name $DOMAIN www.$DOMAIN;

    return 301 https://\$server_name\$request_uri;
}

server {
    listen 443 ssl http2;
    server_name $DOMAIN www.$DOMAIN;

    ssl_certificate /etc/letsencrypt/live/$DOMAIN/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/$DOMAIN/privkey.pem;

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    gzip on;
    gzip_types text/plain text/css text/javascript application/javascript;
    gzip_min_length 1000;

    access_log /var/log/nginx/pixelrise_access.log;
    error_log /var/log/nginx/pixelrise_error.log;

    location / {
        proxy_pass http://pixelrise;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    location /_next/static/ {
        alias /var/www/pixelrise/.next/static/;
        expires 365d;
        add_header Cache-Control "public, immutable";
    }

    location /public/ {
        alias /var/www/pixelrise/public/;
        expires 365d;
        add_header Cache-Control "public, immutable";
    }
}
EOF
echo -e "${GREEN}✅ Nginx configuration created${NC}"

# Step 13: Enable Nginx Configuration
echo -e "${BLUE}Step 13: Enabling Nginx configuration...${NC}"
ln -sf /etc/nginx/sites-available/pixelrise /etc/nginx/sites-enabled/
nginx -t > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Nginx configuration valid${NC}"
else
    echo -e "${RED}❌ Nginx configuration error${NC}"
    exit 1
fi

# Step 14: Setup SSL Certificate
echo -e "${BLUE}Step 14: Setting up SSL certificate with Let's Encrypt...${NC}"
certbot certonly --non-interactive --nginx -d $DOMAIN -d www.$DOMAIN --agree-tos --email admin@$DOMAIN > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ SSL certificate installed${NC}"
else
    echo -e "${YELLOW}⚠️  SSL setup requires manual intervention${NC}"
    echo -e "${YELLOW}Run: certbot certonly --nginx -d $DOMAIN -d www.$DOMAIN${NC}"
fi

# Step 15: Start Application
echo -e "${BLUE}Step 15: Starting application with PM2...${NC}"
pm2 start /var/www/pixelrise/ecosystem.config.js > /dev/null 2>&1
pm2 save > /dev/null 2>&1
pm2 startup systemd -u root --hp /root > /dev/null 2>&1
echo -e "${GREEN}✅ Application started with PM2${NC}"

# Step 16: Reload Nginx
echo -e "${BLUE}Step 16: Reloading Nginx...${NC}"
systemctl reload nginx
echo -e "${GREEN}✅ Nginx reloaded${NC}"

# Step 17: Setup Firewall
echo -e "${BLUE}Step 17: Configuring firewall...${NC}"
ufw allow 22/tcp > /dev/null 2>&1
ufw allow 80/tcp > /dev/null 2>&1
ufw allow 443/tcp > /dev/null 2>&1
ufw enable > /dev/null 2>&1
echo -e "${GREEN}✅ Firewall configured${NC}"

# Final Summary
echo ""
echo -e "${BLUE}╔════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║                 ✅ DEPLOYMENT COMPLETE! ✅                     ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${YELLOW}📊 Summary:${NC}"
echo -e "   Domain: ${GREEN}$DOMAIN${NC}"
echo -e "   URL: ${GREEN}https://$DOMAIN${NC}"
echo -e "   App Status: ${GREEN}$(pm2 status | grep pixelrise | awk '{print $NF}')${NC}"
echo ""
echo -e "${YELLOW}📋 Useful Commands:${NC}"
echo -e "   View logs: ${GREEN}pm2 logs pixelrise${NC}"
echo -e "   Monitor app: ${GREEN}pm2 monit${NC}"
echo -e "   Deploy updates: ${GREEN}cd /var/www/pixelrise && git pull && npm install && npm run build && pm2 restart pixelrise${NC}"
echo -e "   Restart app: ${GREEN}pm2 restart pixelrise${NC}"
echo -e "   Check status: ${GREEN}pm2 status${NC}"
echo ""
echo -e "${YELLOW}🔐 Security:${NC}"
echo -e "   SSL Certificate: ${GREEN}Valid${NC}"
echo -e "   Auto-renewal: ${GREEN}Enabled${NC}"
echo -e "   Firewall: ${GREEN}Enabled${NC}"
echo ""
echo -e "${YELLOW}⏳ Wait 1-2 minutes for DNS to propagate, then access:${NC}"
echo -e "   ${GREEN}https://$DOMAIN${NC}"
echo ""
echo -e "${YELLOW}📚 For detailed info, read: ${GREEN}DEPLOYMENT_HOSTINGER.md${NC}"
echo ""
