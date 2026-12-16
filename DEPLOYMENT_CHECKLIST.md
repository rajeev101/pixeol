# ✅ pixelRise Deployment Checklist

**Everything you need to deploy pixelRise to your existing VPS**

---

## 📋 Pre-Deployment Checklist

Before you start, ensure you have:

- [ ] **VPS Access**
  - [ ] SSH credentials (IP, port, username, password)
  - [ ] Can connect: `ssh root@YOUR_VPS_IP`
  - [ ] Already have mapawallet running

- [ ] **Domain**
  - [ ] Domain name ready (e.g., pixelrise.com)
  - [ ] Can update DNS records
  - [ ] DNS pointing to VPS IP (or will do after setup)

- [ ] **GitHub Account**
  - [ ] Repository cloned: https://github.com/rajeev101/pixeol
  - [ ] All code is on GitHub (✅ Done)

---

## 🚀 Deployment Steps Checklist

### Step 1: Connect to VPS
- [ ] Open terminal
- [ ] Run: `ssh root@YOUR_VPS_IP`
- [ ] Successfully connected to VPS
- [ ] Can see command prompt

### Step 2: Deploy pixelRise
- [ ] Copy entire command block from DEPLOY_QUICK_VPS.md
- [ ] Paste into VPS terminal
- [ ] Wait for setup to complete (2-3 minutes)
- [ ] See "✅ pixelRise deployed on port 3001" message
- [ ] Run `pm2 status` to verify both apps running

### Step 3: Configure Nginx
- [ ] Read DEPLOY_QUICK_VPS.md Nginx section
- [ ] Replace `pixelrise.com` with your domain
- [ ] Run the entire Nginx configuration block
- [ ] Run `nginx -t` to verify (should say "syntax is ok")
- [ ] Nginx reloaded successfully

### Step 4: Setup SSL Certificate
- [ ] Replace `pixelrise.com` with your domain
- [ ] Run certbot command
- [ ] Enter email when prompted
- [ ] Agree to terms (yes)
- [ ] Choose update notifications (y/n)
- [ ] Certificate obtained successfully
- [ ] Nginx reloaded

### Step 5: Verify Deployment
- [ ] Run `pm2 status` - both apps show "online"
- [ ] Test locally: `curl http://127.0.0.1:3001`
- [ ] Check Nginx: `systemctl status nginx` - shows "active"
- [ ] Check ports: `netstat -tlnp | grep node` - shows :3000 and :3001
- [ ] SSL certificate valid (green lock in browser)

---

## ✅ Post-Deployment Verification

### Browser Tests
- [ ] Visit https://pixelrise.com in browser
- [ ] Page loads completely
- [ ] SSL certificate valid (green lock)
- [ ] Service Worker active (check DevTools > Application)
- [ ] Caching working (check Network tab)
- [ ] No console errors

### Performance Tests
- [ ] First visit: measure load time
- [ ] Refresh page: should be much faster
- [ ] Service Worker active in DevTools
- [ ] Cache storage populated (see Application > Storage)

### Functionality Tests
- [ ] All pages load correctly
- [ ] Images display properly
- [ ] Links work
- [ ] Responsive design works on mobile
- [ ] PWA installable (iOS/Android)

### Monitoring Tests
- [ ] `pm2 status` shows both apps online
- [ ] `pm2 logs pixelrise` shows no errors
- [ ] `pm2 monit` shows reasonable memory usage
- [ ] Nginx log shows successful requests (200 status)

---

## 📊 Configuration Verification

### Directory Structure
- [ ] `/var/www/pixelrise/` directory exists
- [ ] `package.json` present
- [ ] `.next/` build directory exists
- [ ] `node_modules/` populated
- [ ] `ecosystem.config.js` present
- [ ] `public/` and `src/` directories exist

### PM2 Configuration
- [ ] `pm2 status` shows pixelrise online
- [ ] App running on port 3001
- [ ] NODE_ENV set to production
- [ ] Auto-restart enabled
- [ ] Logs being written to /var/log/

### Nginx Configuration
- [ ] `/etc/nginx/sites-available/pixelrise` exists
- [ ] `/etc/nginx/sites-enabled/pixelrise` symlink exists
- [ ] `nginx -t` confirms valid configuration
- [ ] Nginx running: `systemctl status nginx`
- [ ] Both HTTP and HTTPS configured

### SSL Certificate
- [ ] `certbot certificates` shows your domain
- [ ] Certificate is valid (not expired)
- [ ] Certificate location: `/etc/letsencrypt/live/`
- [ ] Auto-renewal enabled
- [ ] HTTPS redirect working (HTTP → HTTPS)

---

## 🔄 Post-Deployment Tasks

### Immediate (Day 1)
- [ ] Test all features thoroughly
- [ ] Check performance in DevTools
- [ ] Verify Service Worker caching
- [ ] Test on mobile devices
- [ ] Check error logs: `pm2 logs pixelrise --err`

### Short-term (Week 1)
- [ ] Monitor application performance
- [ ] Check PM2 memory usage
- [ ] Verify SSL auto-renewal working
- [ ] Test PWA installation
- [ ] Load test with multiple users

### Ongoing (Weekly)
- [ ] Check app logs regularly
- [ ] Monitor resource usage
- [ ] Verify SSL certificate status
- [ ] Update packages: `npm update`
- [ ] Deploy any bug fixes

---

## 🆘 Troubleshooting Checklist

### App Won't Start
- [ ] Check logs: `pm2 logs pixelrise`
- [ ] Check port 3001 is free: `lsof -i :3001`
- [ ] Verify dependencies: `npm install`
- [ ] Rebuild: `npm run build`
- [ ] Try manual start: `npm start`

### Domain Not Working
- [ ] Check DNS propagation: `nslookup pixelrise.com`
- [ ] Verify IP: should match your VPS IP
- [ ] Check Nginx listening: `netstat -tlnp | grep nginx`
- [ ] Test locally: `curl http://127.0.0.1:3001`
- [ ] Check firewall: `ufw status`

### SSL Not Working
- [ ] Check certificate exists: `certbot certificates`
- [ ] Verify paths in nginx config
- [ ] Test nginx config: `nginx -t`
- [ ] Check certificate permissions
- [ ] Renew manually: `certbot renew`

### High Memory/CPU
- [ ] Check processes: `pm2 monit`
- [ ] Look for errors: `pm2 logs pixelrise --err`
- [ ] Restart app: `pm2 restart pixelrise`
- [ ] Check disk space: `df -h`
- [ ] Check npm versions

---

## 📈 Performance Verification

### Caching Performance
- [ ] Service Worker registered
- [ ] Cache-first strategy for assets
- [ ] Network-first strategy for pages
- [ ] Cache size reasonable (<50MB)
- [ ] Repeat visits 5-6x faster

### Load Times
- [ ] First visit: baseline (measure in DevTools)
- [ ] Repeat visit: 5-6x faster
- [ ] Service Worker: 0-10ms load time
- [ ] No 404 errors for cached assets
- [ ] All images cached properly

### Browser Compatibility
- [ ] Chrome/Edge: ✅ Full support
- [ ] Firefox: ✅ Full support
- [ ] Safari: ✅ Full support
- [ ] Mobile browsers: ✅ Full support

---

## 🔐 Security Verification

- [ ] [ ] HTTPS only (HTTP redirects to HTTPS)
- [ ] [ ] SSL certificate valid (green lock)
- [ ] [ ] Strict-Transport-Security header set
- [ ] [ ] No sensitive data in logs
- [ ] [ ] File permissions correct (755)
- [ ] [ ] Firewall rules configured
- [ ] [ ] SSH key-based auth (recommended)
- [ ] [ ] Regular updates scheduled

---

## 📚 Documentation Checklist

- [ ] README.md updated with deployment info
- [ ] DEPLOYMENT_EXISTING_VPS.md complete
- [ ] DEPLOY_QUICK_VPS.md bookmarked
- [ ] VPS_SETUP_STEPS.md referenced
- [ ] TESTING_GUIDE.md used for verification
- [ ] README_CACHING.md reviewed

---

## 🎯 Success Criteria

Your deployment is successful when:

✅ **Functionality**
- [ ] All pages load without errors
- [ ] Service Worker active
- [ ] Caching working (5-6x faster on repeat)
- [ ] PWA installable
- [ ] No console errors

✅ **Performance**
- [ ] First visit: normal speed
- [ ] Repeat visits: 5-6x faster
- [ ] Service Worker: immediate response
- [ ] Memory usage: <200MB per app
- [ ] CPU: stable under normal load

✅ **Security**
- [ ] HTTPS working
- [ ] SSL certificate valid
- [ ] No security warnings
- [ ] Headers configured
- [ ] Auto-renewal enabled

✅ **Availability**
- [ ] App online 24/7
- [ ] Auto-restart on crashes
- [ ] Proper logging
- [ ] Monitoring in place
- [ ] Easy to maintain

---

## 🚀 Final Deployment Sign-Off

```
Date: ________________
VPS IP: ________________
Domain: ________________
Mapawallet Status: ✅ Running
pixelRise Status: ✅ Running
Nginx Status: ✅ Running
SSL Certificate: ✅ Valid
Caching: ✅ Working (5-6x faster)
Monitoring: ✅ Enabled
Backups: ✅ Configured

Signed: ________________
```

---

## 📞 Support Resources

If something goes wrong:

1. **Check Logs First**
   ```bash
   pm2 logs pixelrise
   tail -f /var/log/nginx/pixelrise_error.log
   ```

2. **Read Documentation**
   - DEPLOYMENT_EXISTING_VPS.md (Troubleshooting section)
   - DEPLOY_QUICK_VPS.md (Common issues)
   - VPS_SETUP_STEPS.md (Detailed steps)

3. **Verify Setup**
   ```bash
   pm2 status
   nginx -t
   systemctl status nginx
   ```

4. **Get Help**
   - GitHub Issues: https://github.com/rajeev101/pixeol/issues
   - Hostinger Support: https://support.hostinger.com
   - Stack Overflow: search your error message

---

## ✨ You're Ready!

All checklists passed? Congratulations! 🎉

Your pixelRise application is now:
- ✅ Live on your domain
- ✅ Running alongside mapawallet
- ✅ Fully cached and optimized
- ✅ Secure with SSL/HTTPS
- ✅ Auto-restarting on crashes
- ✅ Ready for production

**Time to celebrate!** 🚀
