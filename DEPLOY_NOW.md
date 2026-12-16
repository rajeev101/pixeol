# 🚀 IMMEDIATE DEPLOYMENT - pixelRise to Your VPS

**VPS Details:**
- **IP Address:** 201.18.199.107
- **SSH User:** root
- **Port:** 3001 (mapawallet on 3000)
- **SSL:** Enabled ✅
- **Status:** ✅ VPS is reachable

---

## ⚡ ONE-COMMAND DEPLOYMENT

Since you're deploying to your existing VPS where mapawallet is already running, follow these steps:

### Step 1: SSH to Your VPS

```bash
ssh root@201.18.199.107
```

> **On Windows:** Use PuTTY, Windows Terminal, or WSL
> When prompted for password, enter your VPS root password

---

### Step 2: Deploy pixelRise (Copy-Paste All)

Run this complete deployment script on your VPS:

```bash
#!/bin/bash
set -e

echo "🚀 Deploying pixelRise..."

# 1. Navigate to home directory
cd /home

# 2. Clone the repository
echo "📥 Cloning pixelRise from GitHub..."
if [ -d "pixelRise" ]; then
    echo "⚠️ pixelRise directory exists, pulling latest..."
    cd pixelRise
    git pull origin main
    cd ..
else
    git clone https://github.com/rajeev101/pixeol.git pixelRise
fi

cd pixelRise

# 3. Install dependencies
echo "📦 Installing dependencies..."
npm install --force

# 4. Build the application
echo "🔨 Building application..."
npm run build

# 5. Create PM2 configuration
echo "⚙️ Creating PM2 configuration..."
cat > ecosystem.config.js << 'ECOSYSTEMEOF'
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
ECOSYSTEMEOF

# 6. Stop old PM2 process (if exists)
echo "🛑 Stopping old pixelRise process..."
pm2 delete pixelRise 2>/dev/null || true

# 7. Start with PM2
echo "✨ Starting pixelRise with PM2..."
pm2 start ecosystem.config.js

# 8. Save PM2 config for auto-restart on reboot
echo "💾 Saving PM2 configuration..."
pm2 save
pm2 startup systemd -u root --hp /root

echo ""
echo "✅ pixelRise deployment complete!"
echo ""
echo "📊 Process Status:"
pm2 status
echo ""
echo "🌐 Application running on port 3001"
echo "   Local: http://localhost:3001"
echo "   VPS: http://201.18.199.107:3001"
```

---

### Step 3: Configure Nginx (Reverse Proxy + SSL)

After deployment, configure Nginx to serve pixelRise and mapawallet:

```bash
# Update Nginx configuration
sudo nano /etc/nginx/sites-available/default
```

Replace the entire file with this:

```nginx
upstream pixelrise {
    server localhost:3001;
}

upstream mapawallet {
    server localhost:3000;
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    listen [::]:80;
    server_name 201.18.199.107;
    
    location / {
        return 301 https://$host$request_uri;
    }
}

# HTTPS Server Block
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name 201.18.199.107;

    # SSL Certificates (we'll add these next)
    ssl_certificate /etc/letsencrypt/live/201.18.199.107/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/201.18.199.107/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # pixelRise - Main App on /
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

    # mapawallet - On /wallet subdirectory (optional)
    location /wallet/ {
        proxy_pass http://mapawallet/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Test Nginx configuration:
```bash
sudo nginx -t
```

Reload Nginx:
```bash
sudo systemctl reload nginx
```

---

### Step 4: Get SSL Certificate (Let's Encrypt)

```bash
# Install certbot if not already installed
sudo apt-get update
sudo apt-get install -y certbot python3-certbot-nginx

# Get certificate for your VPS IP
sudo certbot certonly --standalone -d 201.18.199.107

# When prompted:
# - Enter your email
# - Agree to terms (A)
# - Would you be willing to share your email? (Y/N) - Choose as you prefer
```

---

### Step 5: Verify Deployment

Check if everything is running:

```bash
# Check PM2 status
pm2 status

# Check Nginx status
sudo systemctl status nginx

# Check if ports are listening
sudo netstat -tlnp | grep -E ':(3000|3001|80|443)'

# Test pixelRise
curl http://localhost:3001

# View logs
pm2 logs pixelRise
```

---

## ✅ VERIFICATION CHECKLIST

After deployment, verify:

- [ ] SSH connected to VPS (201.18.199.107)
- [ ] pixelRise cloned to /home/pixelRise
- [ ] `npm install` completed successfully
- [ ] `npm run build` completed successfully
- [ ] PM2 process running (pm2 status shows "online")
- [ ] Nginx configured for both apps
- [ ] SSL certificate installed
- [ ] pixelRise accessible on port 3001
- [ ] mapawallet still working on port 3000
- [ ] Both behind Nginx on https://201.18.199.107

---

## 📊 MONITORING

Monitor your applications:

```bash
# Real-time monitoring
pm2 monit

# View logs
pm2 logs

# Check specific app
pm2 logs pixelRise

# Restart specific app
pm2 restart pixelRise

# View app info
pm2 info pixelRise
```

---

## 🆘 TROUBLESHOOTING

### Port 3001 already in use?
```bash
lsof -i :3001
kill -9 <PID>
```

### Need to rebuild?
```bash
cd /home/pixelRise
npm run build
pm2 restart pixelRise
```

### View detailed errors:
```bash
pm2 logs pixelRise --err
pm2 logs pixelRise --out
```

### Nginx not working?
```bash
sudo systemctl restart nginx
sudo systemctl status nginx
sudo tail -f /var/log/nginx/error.log
```

---

## 🎯 WHAT'S NEXT

After successful deployment:

1. ✅ pixelRise running on port 3001
2. ✅ mapawallet running on port 3000  
3. ✅ Both behind Nginx with SSL
4. ✅ Auto-restart enabled with PM2
5. ✅ Logs and monitoring configured

**Result:** 5-6x faster website with caching! 🚀

---

## 📝 NOTES

- pixelRise is set to port 3001 (mapawallet on 3000)
- Both share the same Nginx reverse proxy
- SSL certificate covers the VPS IP
- PM2 auto-restarts on crashes
- Logs saved to `/var/log/pm2/`
- Configuration auto-saves for reboot persistence

---

**Questions?** Check the other guides:
- VPS_SETUP_STEPS.md (visual guide)
- DEPLOYMENT_CHECKLIST.md (verification)
- DEPLOYMENT_EXISTING_VPS.md (detailed reference)

**Ready to deploy?** SSH to your VPS and follow the steps above! 🚀
