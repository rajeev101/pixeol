# 🚀 DEPLOYMENT CHECKLIST - pixelRise to Hostinger VPS

**Target VPS:** 201.18.199.107  
**SSH User:** root  
**Port:** 3001  
**Date:** 2026-12-16  

---

## ✅ PRE-DEPLOYMENT (Complete Before SSH)

- [x] Code committed to GitHub (https://github.com/rajeev101/pixeol)
- [x] Service Worker caching implemented
- [x] PWA manifest configured
- [x] Build tested locally
- [x] Documentation created
- [x] Deployment scripts prepared
- [x] VPS IP verified: 201.18.199.107
- [x] VPS is reachable (port 22 open)

---

## ✅ DEPLOYMENT STEPS

### 1. SSH Connection
- [ ] SSH to VPS: `ssh root@201.18.199.107`
- [ ] Enter VPS password when prompted
- [ ] Verify logged in successfully

### 2. Run Deployment Script
- [ ] Navigate to home: `cd /home`
- [ ] Copy deployment script from DEPLOY_NOW.md
- [ ] Or download and run: `bash deploy-pixelrise.sh`
- [ ] Wait for completion (5-10 minutes)

### 3. Verify Initial Deployment
- [ ] PM2 shows pixelRise as "online": `pm2 status`
- [ ] Application accessible: `curl http://localhost:3001`
- [ ] No errors in PM2 logs: `pm2 logs pixelRise` (first 10 lines)

### 4. Configure Nginx
- [ ] Edit Nginx config: `sudo nano /etc/nginx/sites-available/default`
- [ ] Replace with content from `nginx-pixelrise.conf`
- [ ] Test Nginx: `sudo nginx -t`
- [ ] Reload Nginx: `sudo systemctl reload nginx`

### 5. Set Up SSL Certificate
- [ ] Stop Nginx temporarily (if needed): `sudo systemctl stop nginx`
- [ ] Run certbot: `sudo certbot certonly --standalone -d 201.18.199.107`
- [ ] Enter email address
- [ ] Agree to terms (A)
- [ ] Wait for certificate generation
- [ ] Restart Nginx: `sudo systemctl restart nginx`

### 6. Verify HTTPS
- [ ] Check certificate: `sudo certbot certificates`
- [ ] Certificate should show "VALID" status
- [ ] Auto-renewal enabled: `sudo systemctl enable certbot.timer`

---

## ✅ FINAL VERIFICATION

### Application Status
- [ ] Check process: `pm2 status`
- [ ] Check ports: `sudo netstat -tlnp | grep -E ':(3000|3001|80|443)'`
- [ ] Expected output:
  - Port 3000: mapawallet (existing)
  - Port 3001: pixelRise (new)
  - Port 80: Nginx (HTTP redirect)
  - Port 443: Nginx (HTTPS)

### Application Access
- [ ] HTTP redirect works: `curl -I http://201.18.199.107` (should redirect to HTTPS)
- [ ] HTTPS accessible: `curl -k https://201.18.199.107` (shows HTML)
- [ ] Check Service Worker: DevTools → Application → Service Workers (should show registered)
- [ ] Check caching: Network tab → reload → check cache headers

### Both Apps Running
- [ ] mapawallet on 3000: `curl http://localhost:3000`
- [ ] pixelRise on 3001: `curl http://localhost:3001`
- [ ] Both responding with 200 status

### Logs & Monitoring
- [ ] View pixelRise logs: `pm2 logs pixelRise`
- [ ] No "error" or "FATAL" messages
- [ ] Application processes shown as running
- [ ] No 500 errors in Nginx: `sudo tail -f /var/log/nginx/pixelrise_error.log`

---

## 📊 PERFORMANCE VERIFICATION

After deployment, test caching performance:

```bash
# Test 1: Initial page load
time curl http://localhost:3001 > /dev/null

# Test 2: Cached page load (should be faster)
time curl http://localhost:3001 > /dev/null

# Test 3: Check cache headers
curl -I http://localhost:3001 | grep -i cache-control

# Expected output: 
# cache-control: public, max-age=3600, s-maxage=3600
```

Performance improvement should be **5-6x faster** on repeat visits.

---

## 🆘 TROUBLESHOOTING

### Issue: pixelRise shows as "stopped" in PM2
```bash
# Check error
pm2 logs pixelRise --err

# Restart
pm2 restart pixelRise

# If persists, check dependencies
cd /home/pixelRise
npm install --force
npm run build
pm2 restart pixelRise
```

### Issue: Nginx shows error
```bash
# Check configuration
sudo nginx -t

# Check error log
sudo tail -f /var/log/nginx/error.log

# Restart Nginx
sudo systemctl restart nginx
```

### Issue: SSL certificate not found
```bash
# Check certificates
sudo certbot certificates

# If missing, regenerate
sudo certbot certonly --standalone -d 201.18.199.107

# Update Nginx config paths if needed
sudo nano /etc/nginx/sites-available/default
```

### Issue: Can't reach HTTPS
```bash
# Check firewall
sudo ufw status

# Allow ports if needed
sudo ufw allow 80
sudo ufw allow 443

# Reload firewall
sudo ufw reload
```

---

## 📝 DEPLOYMENT SUMMARY

| Item | Status | Details |
|------|--------|---------|
| **Repository** | ✅ | https://github.com/rajeev101/pixeol |
| **VPS IP** | ✅ | 201.18.199.107 |
| **SSH Access** | ✅ | Reachable on port 22 |
| **Port 3001** | ⏳ | pixelRise (after deployment) |
| **Port 3000** | ✅ | mapawallet (existing) |
| **Nginx** | ⏳ | Configure after PM2 start |
| **SSL/HTTPS** | ⏳ | Setup with certbot |
| **Caching** | ⏳ | Verify after deployment |
| **PM2 Auto-start** | ⏳ | Save configuration |

---

## 📋 NEXT STEPS AFTER VERIFICATION

1. **Monitor Application**
   ```bash
   pm2 monit              # Real-time monitoring
   pm2 logs pixelRise     # View logs
   ```

2. **Check Performance**
   - Visit https://201.18.199.107 in browser
   - Open DevTools → Network → reload
   - Check cache headers and performance
   - Verify Service Worker registered

3. **Set Up Domain (Optional)**
   - If you have a domain, update DNS to point to VPS IP
   - Get another SSL certificate for domain: `sudo certbot certonly -d yourdomain.com`
   - Update Nginx config with domain name

4. **Automatic Updates** (Optional)
   ```bash
   # Enable automatic security updates
   sudo apt-get install -y unattended-upgrades
   sudo dpkg-reconfigure -plow unattended-upgrades
   ```

---

## 🎉 SUCCESS INDICATORS

When everything is working:

- ✅ pixelRise accessible via HTTPS
- ✅ Service Worker registered
- ✅ Pages loading 5-6x faster on repeat visits
- ✅ mapawallet still working on port 3000
- ✅ Both apps behind Nginx
- ✅ SSL certificate valid
- ✅ PM2 auto-restart enabled
- ✅ Logs monitoring setup
- ✅ Zero console errors
- ✅ Ready for production use

---

## 📚 REFERENCE DOCUMENTS

- **DEPLOY_NOW.md** - Main deployment guide (copy-paste ready)
- **deploy-pixelrise.sh** - Automated deployment script
- **nginx-pixelrise.conf** - Nginx configuration template
- **DEPLOYMENT_EXISTING_VPS.md** - Detailed reference guide
- **VPS_SETUP_STEPS.md** - Visual step-by-step guide

---

**Start deployment:** Follow DEPLOY_NOW.md step by step! 🚀
