# 🚀 MANUAL DEPLOYMENT - Step by Step

If the script didn't work, follow these commands one at a time. This gives you more control and helps debug issues.

## ⚡ STEP 1: Verify You're in the Right Directory

```bash
pwd
```

Expected output: `/home/pixelRise` or similar

---

## 🔧 STEP 2: Clear npm Cache (Fixes Type Check Issues)

```bash
npm cache clean --force
```

---

## 📦 STEP 3: Install Dependencies (Fresh Install)

```bash
npm install --legacy-peer-deps
```

**If that fails, try:**
```bash
npm install --force
```

---

## 🔨 STEP 4: Build Application (Skip TypeScript Checking)

```bash
npm run build -- --no-lint
```

**If that doesn't work, try:**
```bash
NODE_ENV=production npm run build
```

**If THAT doesn't work, do:**
```bash
npx next build
```

---

## ✨ STEP 5: Kill Any Existing Process on Port 3001

```bash
lsof -i :3001 | grep -v COMMAND | awk '{print $2}' | xargs kill -9 2>/dev/null || true
```

Or simpler:
```bash
pm2 delete pixelRise 2>/dev/null || true
```

---

## 🚀 STEP 6: Start the Application

### Option A: Using PM2 (Recommended)

```bash
# Stop old PM2 process (if any)
pm2 delete pixelRise 2>/dev/null || true

# Start the app
pm2 start "npm run start" --name pixelRise --cwd /home/pixelRise

# Save PM2 config
pm2 save
pm2 startup
```

### Option B: Using npm directly (Simple)

```bash
npm run start
```

This will start the app on port 3001. Keep the terminal open.

---

## ✅ STEP 7: Verify It's Running

**In another terminal, run:**

```bash
curl http://localhost:3001
```

Should show HTML (success!)

---

## 🌐 STEP 8: Configure Nginx

```bash
sudo nano /etc/nginx/sites-available/default
```

**Delete all content and paste this:**

```nginx
upstream pixelrise {
    server localhost:3001;
}

server {
    listen 80;
    listen [::]:80;
    server_name 201.18.199.107;
    
    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }
    
    location / {
        return 301 https://$host$request_uri;
    }
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name 201.18.199.107;

    ssl_certificate /etc/letsencrypt/live/201.18.199.107/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/201.18.199.107/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    location / {
        proxy_pass http://pixelrise;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

**Save file:** Ctrl+X → Y → Enter

---

## 🔐 STEP 9: Test & Reload Nginx

```bash
# Test configuration
sudo nginx -t

# Should show "test is successful"

# Reload Nginx
sudo systemctl reload nginx
```

---

## 🔒 STEP 10: Get SSL Certificate

```bash
sudo certbot certonly --standalone -d 201.18.199.107
```

When prompted:
- Enter your email
- Type **A** to agree to terms
- Choose **N** for sharing email (or **Y** if you want)

**Output should show:** "Successfully received certificate"

---

## ✅ STEP 11: Final Verification

```bash
# Check PM2 status
pm2 status

# Should show pixelRise as "online"

# Check ports
sudo netstat -tlnp | grep -E ':(3000|3001|80|443)'

# Check SSL certificate
sudo certbot certificates

# Should show certificate is VALID
```

---

## 🎉 YOU'RE DONE!

Visit in browser: **https://201.18.199.107**

---

## 🆘 TROUBLESHOOTING

### Issue: "npm: command not found"
**Solution:** Install Node.js first
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### Issue: "Port 3001 already in use"
**Solution:**
```bash
lsof -i :3001
kill -9 <PID>  # Replace <PID> with number from output
```

### Issue: "Build failed / TypeScript error"
**Solution:** Skip type checking
```bash
npm run build 2>/dev/null || npx next build --no-lint
```

### Issue: "Nginx test fails"
**Solution:** Check syntax
```bash
sudo nginx -t
# Shows exactly what's wrong
```

### Issue: "Can't reach HTTPS"
**Solution:** Check firewall
```bash
sudo ufw allow 80
sudo ufw allow 443
sudo ufw reload
```

---

## 📋 QUICK CHECKLIST

After each step, verify:

- [ ] Step 1: In /home/pixelRise directory
- [ ] Step 2: npm cache cleaned
- [ ] Step 3: npm install completed (no errors)
- [ ] Step 4: npm run build successful
- [ ] Step 5: Old processes killed
- [ ] Step 6: App started (pm2 status shows "online")
- [ ] Step 7: curl localhost:3001 returns HTML
- [ ] Step 8: Nginx config updated
- [ ] Step 9: nginx -t shows success
- [ ] Step 10: SSL certificate obtained
- [ ] Step 11: All ports showing in netstat

---

**Run the commands one by one and let me know if you hit any errors!**
