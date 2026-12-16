# 🎯 Your Deployment - Step by Step

**Deploy pixelRise on your existing VPS alongside mapawallet**

---

## 📌 Your Current Setup

```
Your VPS (Hostinger):
├── Port 3000 → mapawallet (already running)
├── Port 3001 → pixelRise  (we're adding this)
└── Nginx → reverse proxy
    ├── mapawallet.com → :3000
    └── pixelrise.com  → :3001
```

---

## 🚀 Deployment Steps (5 Minutes)

### Step 1️⃣: SSH into Your VPS

**Open terminal and run:**
```bash
ssh root@YOUR_VPS_IP
# Replace YOUR_VPS_IP with your actual IP from Hostinger
# Enter password when prompted
```

---

### Step 2️⃣: Deploy pixelRise (Copy-Paste All)

**Once connected, paste this entire block:**

```bash
mkdir -p /var/www/pixelrise && cd /var/www/pixelrise && \
git clone https://github.com/rajeev101/pixeol.git . && \
npm install && \
npm run build && \
cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [{
    name: 'pixelrise',
    script: './node_modules/.bin/next',
    args: 'start',
    env: { NODE_ENV: 'production', PORT: 3001 }
  }]
};
EOF
pm2 start ecosystem.config.js && \
pm2 save && \
echo "✅ pixelRise deployed on port 3001" && \
pm2 status
```

**Wait for this to finish** (should take 2-3 minutes)

**Expected output:**
```
✅ pixelRise deployed on port 3001

id  │ name       │ status    │ memory
────┼───────────┼───────────┼─────────
0   │ mapawallet│ online    │ 85.7 MB
1   │ pixelrise │ online    │ 125 MB
```

✅ **pixelRise is now running!**

---

### Step 3️⃣: Configure Nginx (5 seconds)

**Run this (replace `pixelrise.com` with your domain):**

```bash
DOMAIN="pixelrise.com"

cat > /etc/nginx/sites-available/pixelrise << EOF
upstream pixelrise_app { server 127.0.0.1:3001; }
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
    gzip on;
    location / {
        proxy_pass http://pixelrise_app;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
    location /_next/static/ {
        alias /var/www/pixelrise/.next/static/;
        expires 365d;
        add_header Cache-Control "public, immutable";
    }
}
EOF

ln -s /etc/nginx/sites-available/pixelrise /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
echo "✅ Nginx configured"
```

---

### Step 4️⃣: Get SSL Certificate (1 minute)

**Run this:**

```bash
DOMAIN="pixelrise.com"
certbot certonly --nginx -d $DOMAIN -d www.$DOMAIN
# Follow the prompts, enter your email when asked
```

**Then reload Nginx:**
```bash
systemctl reload nginx
echo "✅ SSL installed"
```

---

### ✅ Verify Everything Works

**Run these commands:**

```bash
# Check both apps running
pm2 status

# Test locally
curl http://127.0.0.1:3001

# Check Nginx is working
systemctl status nginx

# Check open ports
netstat -tlnp | grep node
```

**Expected:**
```
Both apps should show "online" ✓
Port 3000: mapawallet
Port 3001: pixelrise
Nginx should be "active (running)"
```

---

## 🌐 Access Your Apps

**After DNS propagates (1-2 minutes):**

```
mapawallet: https://mapawallet.com
pixelrise:  https://pixelrise.com
```

---

## 📊 Monitor Your Apps

```bash
# Check status
pm2 status

# View logs
pm2 logs pixelrise

# Monitor resources in real-time
pm2 monit

# Both apps restart automatically on crash
```

---

## 🔄 Deploy Updates

**When you push new code to GitHub:**

```bash
cd /var/www/pixelrise
git pull origin main
npm install
npm run build
pm2 restart pixelrise
systemctl reload nginx
echo "✅ Updated!"
```

---

## 🆘 Troubleshooting

### **pixelrise won't start?**
```bash
pm2 logs pixelrise
# Check error message, usually dependency or build issue
```

### **Domain not working?**
```bash
# Check it's pointing to your VPS
nslookup pixelrise.com

# Test locally works
curl http://127.0.0.1:3001
```

### **SSL error?**
```bash
# Check certificate
certbot certificates

# Renew if needed
certbot renew

# Reload nginx
systemctl reload nginx
```

### **Memory issues?**
```bash
# Check which uses more
pm2 monit

# Restart if needed
pm2 restart pixelrise
```

---

## 💡 Important Commands

```bash
# See status of all apps
pm2 status

# View pixelrise logs
pm2 logs pixelrise

# Restart pixelrise
pm2 restart pixelrise

# Stop pixelrise
pm2 stop pixelrise

# Check ports
lsof -i -P -n | grep LISTEN

# Check Nginx config
nginx -t

# Reload Nginx
systemctl reload nginx

# Check SSL certificate
certbot certificates

# Check both apps using memory
ps aux | grep node
```

---

## 🎉 You're Done!

```
✅ pixelRise deployed
✅ Running on port 3001
✅ Domain configured
✅ SSL/HTTPS working
✅ Both apps running together
✅ Auto-restart on crashes
✅ Ready for production
```

---

## 📚 More Help

- **Detailed guide:** `DEPLOYMENT_EXISTING_VPS.md`
- **Full documentation:** `README_CACHING.md`
- **Testing guide:** `TESTING_GUIDE.md`
- **GitHub repo:** https://github.com/rajeev101/pixeol

---

**That's it! Your pixelRise is live! 🚀**
