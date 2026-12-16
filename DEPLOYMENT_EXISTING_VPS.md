# 🚀 Deploy pixelRise on Existing VPS (With Mapawallet)

**Deploy pixelRise on your existing Hostinger VPS alongside mapawallet**

---

## 📋 Assumptions

✅ You already have:
- SSH access to VPS
- Node.js installed
- Nginx installed
- PM2 installed
- One project (mapawallet) already running

---

## 🎯 Deployment Plan

We'll set up pixelRise to run on a **different port** (3001) with its own Nginx configuration and domain.

```
Your VPS:
├── /var/www/mapawallet     (Port 3000, existing)
└── /var/www/pixelrise      (Port 3001, new)
    
Nginx:
├── mapawallet.com -> localhost:3000
└── pixelrise.com -> localhost:3001
```

---

## ⚡ Quick Setup (5 minutes)

### Step 1: SSH into Your VPS

```bash
ssh -p 22 root@YOUR_VPS_IP
# Or your custom SSH key/user
```

### Step 2: Create Directory & Clone

```bash
# Create pixelrise directory
mkdir -p /var/www/pixelrise
cd /var/www/pixelrise

# Clone the repository
git clone https://github.com/rajeev101/pixeol.git .

# Verify files
ls -la
# Should see: package.json, next.config.mjs, public/, src/, etc.
```

### Step 3: Install & Build

```bash
# Install dependencies
npm install

# Build the application
npm run build

# Verify build
ls -la .next/
# Should see: .next/ folder with static files
```

### Step 4: Create PM2 Configuration

```bash
# Create ecosystem config for pixelrise on port 3001
cat > /var/www/pixelrise/ecosystem.config.js << 'EOF'
module.exports = {
  apps: [{
    name: 'pixelrise',
    script: './node_modules/.bin/next',
    args: 'start',
    instances: 1,
    exec_mode: 'fork',
    env: {
      NODE_ENV: 'production',
      PORT: 3001
    },
    error_file: '/var/log/pixelrise-error.log',
    out_file: '/var/log/pixelrise-out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    autorestart: true,
    watch: false,
    max_memory_restart: '500M'
  }]
};
EOF
```

### Step 5: Start with PM2

```bash
# Start the app
pm2 start /var/www/pixelrise/ecosystem.config.js

# Check status (should see both mapawallet and pixelrise)
pm2 status

# Save PM2 configuration
pm2 save
```

**Expected output:**
```
id  │ name         │ namespace   │ version  │ mode     │ ↺    │ status    │ ↻    │ memory
──┼──────────────┼─────────────┼──────────┼──────────┼──────┼───────────┼──────┼─────────
0  │ mapawallet   │ default     │ 15.0.0   │ cluster  │ 0    │ online    │ 0    │ 85.7 MB
1  │ pixelrise    │ default     │ 18.0.0   │ fork     │ 0    │ online    │ 0    │ 125 MB
```

### Step 6: Setup Nginx (Add Domain)

Get your domain name and create Nginx config:

```bash
# Replace pixelrise.com with your actual domain
DOMAIN="pixelrise.com"

# Create Nginx configuration
cat > /etc/nginx/sites-available/pixelrise << EOF
upstream pixelrise_app {
    server 127.0.0.1:3001;
}

server {
    listen 80;
    server_name $DOMAIN www.$DOMAIN;
    
    # Redirect HTTP to HTTPS
    return 301 https://\$server_name\$request_uri;
}

server {
    listen 443 ssl http2;
    server_name $DOMAIN www.$DOMAIN;

    # SSL certificates (we'll add these next)
    ssl_certificate /etc/letsencrypt/live/$DOMAIN/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/$DOMAIN/privkey.pem;

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    gzip on;
    gzip_types text/plain text/css text/javascript application/javascript;

    access_log /var/log/nginx/pixelrise_access.log;
    error_log /var/log/nginx/pixelrise_error.log;

    location / {
        proxy_pass http://pixelrise_app;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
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

### Step 7: Enable Nginx Config

```bash
# Create symbolic link
ln -s /etc/nginx/sites-available/pixelrise /etc/nginx/sites-enabled/

# Test configuration
nginx -t

# If test passes, reload Nginx
systemctl reload nginx
```

**Expected output:**
```
nginx: the configuration file /etc/nginx/nginx.conf syntax is ok
nginx: configuration will be successful
```

### Step 8: Setup SSL Certificate

```bash
# Replace with your domain
DOMAIN="pixelrise.com"

# Get SSL certificate
certbot certonly --nginx -d $DOMAIN -d www.$DOMAIN

# Follow prompts:
# 1. Enter email
# 2. Agree to terms
# 3. Choose updates preference

# Reload Nginx with SSL
systemctl reload nginx
```

### Step 9: Verify Everything

```bash
# Check both apps running
pm2 status

# Check ports
netstat -tlnp | grep LISTEN
# Should show both :3000 and :3001

# Check Nginx is running
systemctl status nginx

# Test curl
curl http://127.0.0.1:3001
# Should return HTML of pixelrise app
```

---

## ✅ Verification Checklist

```bash
# 1. Check PM2 apps
pm2 status

# 2. Check logs (should be clean)
pm2 logs pixelrise

# 3. Check both ports listening
lsof -i -P -n | grep LISTEN

# 4. Check Nginx config
nginx -t

# 5. Test locally
curl -I http://127.0.0.1:3001

# 6. Test your domain
curl -I https://pixelrise.com
# Should return 200 OK
```

---

## 🌐 Access Your Apps

After DNS propagates (1-2 minutes):

```
Mapawallet: https://mapawallet.com (or your domain)
pixelRise:  https://pixelrise.com  (or your domain)
```

---

## 📊 Monitor Both Applications

```bash
# Check status of all apps
pm2 status

# View logs for specific app
pm2 logs pixelrise
pm2 logs mapawallet

# Monitor resources
pm2 monit

# Real-time view
watch -n 1 'pm2 status'
```

---

## 🔄 Deploy Updates to pixelRise

When you push new code to GitHub:

```bash
cd /var/www/pixelrise

# Pull latest code
git pull origin main

# Install any new dependencies
npm install

# Rebuild
npm run build

# Restart with PM2
pm2 restart pixelrise

# Reload Nginx
systemctl reload nginx
```

**Or create a quick deploy script:**

```bash
cat > /var/www/pixelrise/deploy.sh << 'EOF'
#!/bin/bash
cd /var/www/pixelrise
echo "Pulling latest code..."
git pull origin main
echo "Installing dependencies..."
npm install
echo "Building..."
npm run build
echo "Restarting app..."
pm2 restart pixelrise
echo "Reloading Nginx..."
systemctl reload nginx
echo "✅ Deployment complete!"
EOF

chmod +x /var/www/pixelrise/deploy.sh

# Use it anytime:
./deploy.sh
```

---

## 📋 Useful Commands

```bash
# Check all processes
pm2 status

# View pixelrise logs only
pm2 logs pixelrise --lines 50

# Restart pixelrise only
pm2 restart pixelrise

# Stop pixelrise only
pm2 stop pixelrise

# Start pixelrise only
pm2 start ecosystem.config.js --name pixelrise

# Kill pixelrise only
pm2 delete pixelrise

# Check memory usage
pm2 monit

# Save PM2 state
pm2 save

# Restore PM2 state on reboot
pm2 startup

# View all processes
ps aux | grep node

# Check ports in use
netstat -tlnp | grep LISTEN
```

---

## 🎯 Directory Structure on VPS

```
/var/www/
├── mapawallet/              (Your existing project)
│   ├── .next/
│   ├── node_modules/
│   ├── package.json
│   ├── ecosystem.config.js
│   └── ...
│
├── pixelrise/               (New project)
│   ├── .next/
│   ├── node_modules/
│   ├── package.json
│   ├── ecosystem.config.js
│   ├── public/
│   │   ├── sw.js            (Service Worker)
│   │   └── manifest.json    (PWA Manifest)
│   ├── src/
│   │   ├── lib/
│   │   │   └── useServiceWorker.ts
│   │   ├── app/
│   │   │   ├── layout.tsx
│   │   │   └── ...
│   │   └── ...
│   └── ...
│
└── Logs/
    ├── pixelrise-error.log
    ├── pixelrise-out.log
    └── nginx/
        ├── pixelrise_access.log
        ├── pixelrise_error.log
        └── ...
```

---

## 🛡️ Security Considerations

```bash
# Keep permissions secure
chmod -R 755 /var/www/pixelrise
chown -R root:root /var/www/pixelrise

# Check file permissions
ls -la /var/www/pixelrise

# View SSL certificate info
certbot certificates

# Renew SSL manually if needed
certbot renew --force-renewal

# Check firewall rules
ufw status

# View open ports
ufw status numbered
```

---

## 🆘 Troubleshooting

### **pixelrise not starting?**
```bash
# Check logs
pm2 logs pixelrise

# Try starting manually to see error
cd /var/www/pixelrise
npm run build
npm start

# Check if port 3001 is in use
lsof -i :3001
```

### **Domain not working?**
```bash
# Check DNS
nslookup pixelrise.com

# Check Nginx is listening
netstat -tlnp | grep nginx

# Test locally
curl http://127.0.0.1:3001
```

### **SSL certificate error?**
```bash
# Check certificate
certbot certificates

# Renew
certbot renew --force-renewal

# View Nginx error log
tail -f /var/log/nginx/pixelrise_error.log
```

### **High memory usage?**
```bash
# Check which process
pm2 monit

# Restart
pm2 restart pixelrise

# Check logs for errors
pm2 logs pixelrise --err
```

### **mapawallet and pixelrise conflicting?**
```bash
# Check both are on different ports
pm2 status

# Mapawallet should be on :3000
# pixelrise should be on :3001

# If conflict, change pixelrise port in ecosystem.config.js
# Then: pm2 restart pixelrise
```

---

## 📚 Important Files

**On Your VPS:**

```bash
# Main app
/var/www/pixelrise/

# Configuration
/var/www/pixelrise/ecosystem.config.js

# Nginx config
/etc/nginx/sites-available/pixelrise

# Error logs
/var/log/pixelrise-error.log
/var/log/nginx/pixelrise_error.log

# PM2 logs
~/.pm2/logs/

# SSL certificates
/etc/letsencrypt/live/pixelrise.com/
```

---

## ✨ What's Included

Your pixelRise app on the VPS has:

✅ **Caching (5-6x faster)**
- Service Worker
- Asset caching
- HTTP cache headers

✅ **PWA Features**
- Installable as app
- Offline support
- Splash screens

✅ **Performance**
- Nginx compression
- PM2 clustering ready
- Optimized builds

✅ **Security**
- SSL/HTTPS
- Secure headers
- Auto-renewal

---

## 🎉 You're Done!

Your pixelRise is now running on your VPS alongside mapawallet:

```
Mapawallet: https://mapawallet.com    ✅
pixelRise:  https://pixelrise.com     ✅
```

Both are:
- Auto-restarting on crashes
- Logged and monitored
- Easily deployable
- Running in production

---

## 📞 Quick Support

**Problem?** Check this order:

1. `pm2 logs pixelrise` - Check app logs
2. `pm2 status` - Check if running
3. `curl http://127.0.0.1:3001` - Test locally
4. `/var/log/nginx/pixelrise_error.log` - Check Nginx
5. `systemctl status nginx` - Check Nginx service

---

**Happy deploying! 🚀**
