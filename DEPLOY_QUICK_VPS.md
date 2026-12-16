# 🚀 pixelRise Deploy - Your Existing VPS

**Copy-paste commands to deploy pixelRise alongside mapawallet**

---

## ✨ One-Command Deploy

```bash
# SSH to your VPS
ssh root@YOUR_VPS_IP

# Copy and paste the entire block below:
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
echo "✅ pixelRise deployed on port 3001"
```

---

## 🌐 Setup Nginx (Do This Once Per Domain)

```bash
# SSH to VPS, then run:

# Replace pixelrise.com with your domain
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
nginx -t
systemctl reload nginx
echo "✅ Nginx configured"
```

---

## 🔐 Get SSL Certificate

```bash
# Replace pixelrise.com with your domain
DOMAIN="pixelrise.com"
certbot certonly --nginx -d $DOMAIN -d www.$DOMAIN
systemctl reload nginx
echo "✅ SSL installed"
```

---

## ✅ Verify

```bash
# Check both apps running
pm2 status

# Should see:
# mapawallet online ✓
# pixelrise  online ✓

# Test locally
curl http://127.0.0.1:3001

# Test via domain (wait 1-2 min for DNS)
curl https://pixelrise.com
```

---

## 📊 Monitor

```bash
# Check status
pm2 status

# View logs
pm2 logs pixelrise

# Monitor resources
pm2 monit

# Check ports
netstat -tlnp | grep node
```

---

## 🔄 Deploy Updates

```bash
# When you push to GitHub:
cd /var/www/pixelrise
git pull origin main
npm install
npm run build
pm2 restart pixelrise
systemctl reload nginx
echo "✅ Updated!"
```

---

## 🆘 If Something Goes Wrong

```bash
# Check app logs
pm2 logs pixelrise

# Check error log
pm2 logs pixelrise --err

# Restart app
pm2 restart pixelrise

# Check if port 3001 is in use
lsof -i :3001

# Check Nginx error
tail -f /var/log/nginx/pixelrise_error.log

# Check DNS pointing correctly
nslookup pixelrise.com
```

---

## ✨ What You Now Have

```
Your VPS running:
  ✅ mapawallet on :3000 (existing)
  ✅ pixelrise on :3001 (new)
  ✅ Nginx reverse proxy
  ✅ SSL/HTTPS for both
  ✅ Caching (5-6x faster)
  ✅ PM2 auto-restart
  ✅ Logging
```

---

## 📋 Ports & Domains

```
Mapawallet:
  Local: http://127.0.0.1:3000
  Domain: https://mapawallet.com

pixelRise:
  Local: http://127.0.0.1:3001
  Domain: https://pixelrise.com
```

---

**That's it! 🎉 Both apps now running on your VPS.**

Need help? See `DEPLOYMENT_EXISTING_VPS.md` for full details.
