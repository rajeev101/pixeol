# 🚀 pixelRise Deployment Guide - Hostinger VPS

**Complete step-by-step guide to deploy your Next.js application with caching on Hostinger VPS**

---

## 📋 Prerequisites

Before starting, ensure you have:
- ✅ Hostinger VPS account with SSH access
- ✅ Domain name configured to point to your VPS
- ✅ GitHub repository (already done: https://github.com/rajeev101/pixeol.git)
- ✅ Terminal/SSH client (PuTTY, Terminal, or VS Code)
- ✅ Basic command line knowledge

---

## 🔑 Step 1: SSH into Your Hostinger VPS

### Get Your SSH Credentials
1. Log in to Hostinger Control Panel
2. Go to **VPS > Manage**
3. Find **SSH Access** section
4. Note your:
   - **IP Address**
   - **Port** (usually 22)
   - **Username** (usually root or your_user)
   - **Password**

### Connect via Terminal/SSH

**On macOS/Linux:**
```bash
ssh -p 22 root@YOUR_VPS_IP
# Replace YOUR_VPS_IP with your actual IP
# Enter your password when prompted
```

**On Windows (using PowerShell):**
```powershell
ssh -p 22 root@YOUR_VPS_IP
```

**Using PuTTY (Windows):**
- Hostname: YOUR_VPS_IP
- Port: 22
- Username: root
- Password: (from Hostinger panel)

---

## 🛠️ Step 2: Update System & Install Dependencies

Once connected to your VPS, run these commands:

```bash
# Update system packages
apt update && apt upgrade -y

# Install Node.js (LTS version)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
apt install -y nodejs

# Install Nginx (reverse proxy)
apt install -y nginx

# Install PM2 (process manager)
npm install -g pm2

# Install Git (usually pre-installed)
apt install -y git

# Verify installations
node --version
npm --version
nginx --version
pm2 --version
```

**Expected Output:**
```
v18.x.x (Node.js version)
9.x.x (npm version)
nginx/1.x.x (Nginx version)
PM2 version x.x.x (PM2 version)
```

---

## 📁 Step 3: Create Application Directory & Clone Repository

```bash
# Create app directory
mkdir -p /var/www/pixelrise
cd /var/www/pixelrise

# Clone your GitHub repository
git clone https://github.com/rajeev101/pixeol.git .

# Verify files
ls -la
```

You should see all your project files.

---

## 📦 Step 4: Install Dependencies & Build

```bash
# Install npm packages
npm install

# Build the Next.js application
npm run build

# Check build was successful
ls -la .next/
```

**What to expect:**
- Installation takes 2-5 minutes
- Build takes 1-3 minutes
- `.next/` directory should be created

---

## ⚙️ Step 5: Configure PM2 (Process Manager)

PM2 will keep your app running and restart it automatically.

### Create PM2 Configuration File

```bash
# Create ecosystem.config.js
cat > ecosystem.config.js << 'EOF'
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
```

### Start Application with PM2

```bash
# Start the app
pm2 start ecosystem.config.js

# Check status
pm2 status

# Save PM2 configuration
pm2 save

# Setup auto-start on reboot
pm2 startup systemd -u root --hp /root
```

**What to expect:**
```
[PM2] Starting app.js in cluster mode...
[PM2] App now running in production
app              online  1  cluster
```

---

## 🌐 Step 6: Configure Nginx (Reverse Proxy)

Nginx will forward requests to your Node.js app and handle SSL.

### Create Nginx Configuration

```bash
# Create Nginx config
cat > /etc/nginx/sites-available/pixelrise << 'EOF'
upstream pixelrise {
    server 127.0.0.1:3000;
}

server {
    listen 80;
    server_name YOUR_DOMAIN.com www.YOUR_DOMAIN.com;

    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name YOUR_DOMAIN.com www.YOUR_DOMAIN.com;

    # SSL certificates (we'll add these next)
    ssl_certificate /etc/letsencrypt/live/YOUR_DOMAIN.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/YOUR_DOMAIN.com/privkey.pem;

    # Security headers
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # Compression
    gzip on;
    gzip_types text/plain text/css text/javascript application/javascript;
    gzip_min_length 1000;

    # Logging
    access_log /var/log/nginx/pixelrise_access.log;
    error_log /var/log/nginx/pixelrise_error.log;

    # Proxy settings
    location / {
        proxy_pass http://pixelrise;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Static files caching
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
```

### Enable Nginx Configuration

```bash
# Replace YOUR_DOMAIN.com with your actual domain
# For example: sed -i 's/YOUR_DOMAIN.com/pixelrise.com/g' /etc/nginx/sites-available/pixelrise

# Enable the site
ln -s /etc/nginx/sites-available/pixelrise /etc/nginx/sites-enabled/

# Test Nginx configuration
nginx -t

# Reload Nginx
systemctl reload nginx
```

---

## 🔐 Step 7: Setup SSL Certificate (Let's Encrypt)

### Install Certbot

```bash
# Install Certbot
apt install -y certbot python3-certbot-nginx

# Get SSL certificate
certbot certonly --nginx -d YOUR_DOMAIN.com -d www.YOUR_DOMAIN.com

# Follow the prompts:
# 1. Enter your email
# 2. Agree to terms
# 3. Choose to share email (y/n)
```

### Auto-Renew SSL

```bash
# Test renewal
certbot renew --dry-run

# Enable auto-renewal
systemctl enable certbot.timer
systemctl start certbot.timer
```

---

## 🚀 Step 8: Start Everything

```bash
# Start Nginx
systemctl start nginx
systemctl enable nginx

# Start PM2 app (if not already running)
pm2 start ecosystem.config.js

# Check status
systemctl status nginx
pm2 status

# View logs
pm2 logs pixelrise
```

---

## ✅ Step 9: Verify Deployment

### Check if everything is running

```bash
# Check if ports are listening
netstat -tlnp | grep LISTEN

# Check PM2 status
pm2 status

# Check Nginx status
systemctl status nginx

# Check application logs
pm2 logs pixelrise

# Test curl
curl http://localhost:3000
```

### Access Your Application

**Via Browser:**
- Go to: `https://YOUR_DOMAIN.com`
- Should see your pixelRise website
- SSL should be valid (green lock icon)

**Via Terminal:**
```bash
curl -I https://YOUR_DOMAIN.com
```

Expected response: `200 OK`

---

## 🔄 Step 10: Setup Auto-Updates from GitHub

Create a deployment script that pulls latest code and rebuilds:

```bash
# Create deployment script
cat > /var/www/pixelrise/deploy.sh << 'EOF'
#!/bin/bash

echo "🔄 Deploying pixelRise..."

# Stop PM2
pm2 stop pixelrise

# Pull latest code
cd /var/www/pixelrise
git pull origin main

# Install dependencies
npm install

# Build
npm run build

# Start PM2
pm2 start ecosystem.config.js

# Restart Nginx
systemctl reload nginx

echo "✅ Deployment complete!"
EOF

# Make executable
chmod +x /var/www/pixelrise/deploy.sh
```

### Manual Deployment

```bash
# When you want to deploy new code
/var/www/pixelrise/deploy.sh
```

---

## 📊 Monitoring & Troubleshooting

### Monitor Your Application

```bash
# Real-time monitoring
pm2 monit

# View logs
pm2 logs pixelrise

# View error logs
tail -f /var/log/pixelrise-error.log

# View Nginx logs
tail -f /var/log/nginx/pixelrise_error.log
```

### Common Issues & Solutions

#### **Issue: Application won't start**
```bash
# Check logs
pm2 logs pixelrise

# Restart
pm2 restart pixelrise

# Check if port 3000 is in use
lsof -i :3000
```

#### **Issue: Nginx won't start**
```bash
# Test configuration
nginx -t

# Check error log
tail -f /var/log/nginx/error.log

# Restart Nginx
systemctl restart nginx
```

#### **Issue: Can't access domain**
```bash
# Check DNS is pointing to your VPS
nslookup YOUR_DOMAIN.com

# Check Nginx is listening
netstat -tlnp | grep nginx

# Check firewall
sudo ufw status
sudo ufw allow 80
sudo ufw allow 443
```

#### **Issue: SSL certificate not working**
```bash
# Renew certificate
certbot renew

# Check certificate details
certbot certificates

# Reissue certificate
certbot certonly --nginx -d YOUR_DOMAIN.com --force-renewal
```

---

## 🎯 Performance Optimization

### Enable Caching Headers

Already configured in `next.config.mjs`:
```javascript
// Static assets: 1 year cache
headers: {
  source: '/(:path*)',
  headers: [
    {
      key: 'Cache-Control',
      value: 'public, max-age=31536000, immutable'
    }
  ]
}
```

### Monitor Performance

```bash
# Check server resources
htop

# Check disk usage
df -h

# Check memory
free -h

# Check CPU
top
```

---

## 📋 Deployment Checklist

- [ ] SSH access to VPS confirmed
- [ ] Node.js and npm installed
- [ ] Nginx installed and configured
- [ ] PM2 installed and app running
- [ ] SSL certificate installed
- [ ] Domain pointing to VPS
- [ ] Application accessible via HTTPS
- [ ] Service Worker active
- [ ] Caching working
- [ ] PM2 configured to auto-start
- [ ] Logs monitored

---

## 🔐 Security Best Practices

### 1. Firewall Configuration

```bash
# Enable UFW firewall
ufw enable

# Allow SSH
ufw allow 22/tcp

# Allow HTTP & HTTPS
ufw allow 80/tcp
ufw allow 443/tcp

# Check status
ufw status
```

### 2. Keep System Updated

```bash
# Update regularly
apt update && apt upgrade -y

# Set up automatic updates
apt install -y unattended-upgrades
systemctl enable unattended-upgrades
```

### 3. Monitor Security

```bash
# Check failed SSH attempts
grep "Failed password" /var/log/auth.log | wc -l

# Monitor open ports
netstat -tlnp
```

---

## 📞 Hostinger Support

If you encounter issues:
1. **Control Panel:** https://hpanel.hostinger.com
2. **Support Chat:** Available 24/7 in control panel
3. **Knowledge Base:** https://support.hostinger.com
4. **Community Forums:** https://www.hostinger.com/community

---

## 🎉 Deployment Complete!

Your pixelRise application is now live on Hostinger VPS with:

✅ Full caching implementation
✅ SSL/HTTPS security
✅ Automatic process management
✅ High performance
✅ Auto-restart on crashes
✅ Easy deployments

---

## 📚 Additional Resources

- **Next.js Deployment:** https://nextjs.org/docs/deployment
- **PM2 Documentation:** https://pm2.keymetrics.io
- **Nginx Documentation:** https://nginx.org/en/docs
- **Let's Encrypt:** https://letsencrypt.org
- **Hostinger VPS Docs:** https://support.hostinger.com/en/categories/202102721-VPS

---

**Need help? Check the logs and refer to the troubleshooting section above.**

🚀 **Your application is now live!**
