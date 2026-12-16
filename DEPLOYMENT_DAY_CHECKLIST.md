# 📋 DEPLOYMENT DAY CHECKLIST

Your pixelRise deployment package is complete. Use this checklist as you follow the deployment guides.

**VPS Details:**
- IP: 201.18.199.107 ✅
- User: root ✅
- Status: Reachable ✅

---

## 🚀 DEPLOYMENT EXECUTION

### BEFORE YOU START
- [ ] Read DEPLOYMENT_START.md (5 minutes)
- [ ] Have your VPS password ready
- [ ] Have 20-30 minutes available
- [ ] No other deployments happening on VPS

### STEP 1: SSH CONNECTION
- [ ] Open terminal/CMD
- [ ] Run: `ssh root@201.18.199.107`
- [ ] Enter password when prompted
- [ ] Verify logged in successfully

### STEP 2: DEPLOY APPLICATION
- [ ] Run: `cd /home`
- [ ] Run: `git clone https://github.com/rajeev101/pixeol.git pixelRise`
- [ ] Run: `cd pixelRise`
- [ ] Run: `bash deploy-pixelrise.sh`
- [ ] Watch the output (should take 5-10 min)
- [ ] Verify "✅ Deployment Complete" message

### STEP 3: VERIFY PM2 IS RUNNING
- [ ] Run: `pm2 status`
- [ ] Look for pixelRise row
- [ ] Status should show "online" (green)
- [ ] If not, check: `pm2 logs pixelRise --err`

### STEP 4: CONFIGURE NGINX
- [ ] Run: `sudo nano /etc/nginx/sites-available/default`
- [ ] Delete all existing content
- [ ] Copy content from local `nginx-pixelrise.conf` file
- [ ] Paste into nano editor
- [ ] Save: Press Ctrl+X → Y → Enter
- [ ] Test: `sudo nginx -t`
- [ ] Should show "test is successful"

### STEP 5: RELOAD NGINX
- [ ] Run: `sudo systemctl reload nginx`
- [ ] Check status: `sudo systemctl status nginx`
- [ ] Should show "active (running)" in green

### STEP 6: GET SSL CERTIFICATE
- [ ] Run: `sudo certbot certonly --standalone -d 201.18.199.107`
- [ ] Enter your email address
- [ ] Type A to agree to terms
- [ ] Type Y/N for email sharing (your choice)
- [ ] Wait for "Successfully received certificate" message
- [ ] Should show certificate path at the end

### STEP 7: RESTART NGINX (FINAL)
- [ ] Run: `sudo systemctl restart nginx`
- [ ] Check: `sudo systemctl status nginx`
- [ ] Should show "active (running)"

---

## ✅ VERIFICATION CHECKLIST

After deployment completes, verify everything:

### Application Running
```
pm2 status
```
- [ ] pixelRise shows as "online"
- [ ] Memory usage < 500MB
- [ ] No error messages

### Ports Open
```
sudo netstat -tlnp | grep -E ':(3000|3001|80|443)'
```
- [ ] 3000 (mapawallet) - tcp LISTEN ✅
- [ ] 3001 (pixelRise) - tcp LISTEN ✅
- [ ] 80 (HTTP) - tcp LISTEN ✅
- [ ] 443 (HTTPS) - tcp LISTEN ✅

### Quick Tests
```
# Test local access
curl http://localhost:3001
# Should show HTML (no errors)

curl https://localhost:3001 -k
# Should show HTML (ignore SSL warning)
```

### Nginx Logs (Check for errors)
```
sudo tail -20 /var/log/nginx/error.log
```
- [ ] No "error" or "FATAL" messages
- [ ] Empty or only warnings is OK

### PM2 Logs (Check for errors)
```
pm2 logs pixelRise | head -20
```
- [ ] No "error" or "crash" messages
- [ ] Should see startup messages
- [ ] "Listen on port 3001" message present

---

## 🌐 FINAL ACCESS TESTS

From your local computer (outside VPS):

### Test HTTP Redirect
```
curl -I http://201.18.199.107
```
- [ ] Should show "301" or "302" redirect
- [ ] Location header points to https://

### Test HTTPS Access
```
curl https://201.18.199.107 --insecure
```
- [ ] Should show HTML content
- [ ] No connection refused error

### Browser Test
- [ ] Open browser
- [ ] Go to: https://201.18.199.107
- [ ] Website loads (ignore SSL warning if self-signed)
- [ ] Check DevTools → Application → Service Workers
- [ ] Service Worker should show as "activated"

### Check SSL Certificate
```
# From VPS:
sudo certbot certificates
```
- [ ] Should show certificate for 201.18.199.107
- [ ] Status: VALID ✅
- [ ] Expiry date in future ✅

---

## 📊 PERFORMANCE VERIFICATION

Test that caching is working:

```bash
# From VPS terminal:

# Test 1: Initial load (slower)
time curl http://localhost:3001 > /dev/null
# Note the time

# Test 2: Cached load (faster)
time curl http://localhost:3001 > /dev/null
# Should be significantly faster

# Expected: 2nd load is 5-6x faster
```

### Check Cache Headers
```bash
curl -I http://localhost:3001 | grep -i cache-control
```
- [ ] Shows "max-age" value
- [ ] Should show "3600" or similar
- [ ] Shows "public" ✅

---

## 🔄 BOTH APPS VERIFICATION

Verify mapawallet still works:

```bash
# From VPS:
pm2 status
```
- [ ] mapawallet shows "online" ✅
- [ ] pixelRise shows "online" ✅
- [ ] Both have green status ✅

```bash
# Test both locally
curl http://localhost:3000  # mapawallet
curl http://localhost:3001  # pixelRise
```
- [ ] Both return HTML content ✅
- [ ] No errors from either ✅

---

## 🆘 TROUBLESHOOTING

If something failed, check:

### pixelRise not online?
```bash
pm2 logs pixelRise --err
# Check error message
# Look in DEPLOYMENT_QUICK_CHECKLIST.md → Troubleshooting
```

### Nginx failing?
```bash
sudo nginx -t  # Check syntax
sudo systemctl status nginx  # Check status
sudo tail -f /var/log/nginx/error.log  # View errors
```

### Certificate issue?
```bash
sudo certbot certificates  # Check status
# Or reinstall: sudo certbot certonly --standalone -d 201.18.199.107
```

### Port 3001 in use?
```bash
lsof -i :3001  # See what's using it
kill -9 <PID>  # Kill if needed
pm2 restart pixelRise  # Restart
```

---

## ✨ SUCCESS INDICATORS

You've successfully deployed when:

- ✅ `pm2 status` shows pixelRise as "online"
- ✅ `curl https://201.18.199.107` returns HTML
- ✅ Browser loads website (even with SSL warning)
- ✅ Service Worker registered in DevTools
- ✅ No errors in `pm2 logs pixelRise`
- ✅ No errors in `/var/log/nginx/error.log`
- ✅ HTTPS works (curl -I shows 200)
- ✅ mapawallet still running on 3000
- ✅ Both apps behind Nginx proxy

**Result:** pixelRise deployed successfully! 🎉

---

## 📚 QUICK REFERENCE

**Check status:**
```bash
pm2 status           # App status
pm2 logs pixelRise   # App logs
sudo systemctl status nginx  # Nginx status
```

**Restart services:**
```bash
pm2 restart pixelRise       # Restart app
sudo systemctl restart nginx # Restart reverse proxy
```

**View certificates:**
```bash
sudo certbot certificates   # Certificate status
sudo certbot renew --dry-run # Test auto-renewal
```

**Monitor in real-time:**
```bash
pm2 monit            # Real-time monitoring
pm2 logs pixelRise --tail 50  # Last 50 lines
```

---

## 🎯 NEXT STEPS AFTER SUCCESS

1. **Monitor** - Watch logs for first 10 minutes
2. **Test** - Verify caching performance improvement
3. **Backup** - Save your PM2 configuration
4. **Update Domain** - If you have a domain, point it to VPS IP
5. **Monitor** - Set up monitoring/alerts (optional)

---

**You got this! Happy deploying! 🚀**

For detailed help, see:
- DEPLOYMENT_START.md (overview)
- DEPLOY_NOW.md (step-by-step)
- DEPLOYMENT_QUICK_CHECKLIST.md (troubleshooting)
- DEPLOYMENT_EXISTING_VPS.md (deep dive)
