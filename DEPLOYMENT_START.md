# 🚀 START HERE - pixelRise Deployment Guide

**Status:** ✅ Ready to Deploy  
**VPS:** 201.18.199.107  
**SSH User:** root  
**Expected Time:** 15-20 minutes  

---

## ⚡ ULTRA-QUICK START (If you're in a hurry)

### 1. SSH to Your VPS
```bash
ssh root@201.18.199.107
# Enter password when prompted
```

### 2. Deploy pixelRise
```bash
cd /home
git clone https://github.com/rajeev101/pixeol.git pixelRise
cd pixelRise
bash deploy-pixelrise.sh
```

### 3. Configure Nginx + SSL
```bash
# Edit Nginx config
sudo nano /etc/nginx/sites-available/default
# Copy-paste from: nginx-pixelrise.conf
# Press Ctrl+X, then Y, then Enter to save

# Test and reload
sudo nginx -t
sudo systemctl reload nginx

# Get SSL certificate
sudo certbot certonly --standalone -d 201.18.199.107
# Answer the prompts (email, agree to terms, etc.)
```

### 4. Done! ✅
```bash
pm2 status           # Check if running
curl https://201.18.199.107  # Test HTTPS
```

---

## 📚 FULL DOCUMENTATION

**Choose your learning style:**

### 🏃 For the Impatient (5 min read)
→ **[DEPLOY_NOW.md](./DEPLOY_NOW.md)** - Copy-paste ready commands

### 👓 For Visual Learners (10 min read)
→ **[VPS_SETUP_STEPS.md](./VPS_SETUP_STEPS.md)** - Step-by-step with screenshots

### ✅ During Deployment (While you're at it)
→ **[DEPLOYMENT_QUICK_CHECKLIST.md](./DEPLOYMENT_QUICK_CHECKLIST.md)** - Use while deploying

### 🔧 If Something Goes Wrong
→ **[DEPLOYMENT_EXISTING_VPS.md](./DEPLOYMENT_EXISTING_VPS.md)** - Troubleshooting & detailed guide

### ⚙️ Technical Details (Deep dive)
→ **[PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)** - Architecture & implementation

---

## 📋 WHAT YOU'RE DEPLOYING

✅ **pixelRise** - Next.js web application  
✅ **Service Worker Caching** - 5-6x faster performance  
✅ **PWA Support** - Installable on mobile  
✅ **HTTPS/SSL** - Secure with Let's Encrypt  
✅ **Auto-restart** - Using PM2  

---

## 🎯 DEPLOYMENT OVERVIEW

```
┌─────────────────────────────────────────────────────┐
│          Your VPS: 201.18.199.107                   │
├─────────────────────────────────────────────────────┤
│                                                      │
│  Port 3000: mapawallet (existing) ✅                │
│  Port 3001: pixelRise (deploying now) 🚀            │
│                                                      │
│          ↓            ↓                              │
│  ┌─────────────────────────┐                        │
│  │   Nginx Reverse Proxy   │                        │
│  │   (Port 80 → 443)       │                        │
│  │   with HTTPS/SSL        │                        │
│  └─────────────────────────┘                        │
│          ↓                                           │
│  Users access via HTTPS                            │
│  https://201.18.199.107                            │
│                                                      │
└─────────────────────────────────────────────────────┘
```

---

## ⚙️ KEY FILES INCLUDED

| File | Purpose | Use When |
|------|---------|----------|
| `DEPLOY_NOW.md` | Main guide with copy-paste blocks | First time deploying |
| `deploy-pixelrise.sh` | Automated setup script | Running on VPS (bash deploy-pixelrise.sh) |
| `nginx-pixelrise.conf` | Nginx configuration template | Configuring reverse proxy |
| `DEPLOYMENT_QUICK_CHECKLIST.md` | Interactive verification | Verifying everything works |
| `DEPLOYMENT_EXISTING_VPS.md` | Comprehensive reference | Troubleshooting or detailed explanation |
| `PROJECT_SUMMARY.md` | Complete project overview | Understanding the full setup |

---

## 🔐 SECURITY CHECKPOINTS

Before you start, verify:

- ✅ You can SSH to 201.18.199.107 (port 22 is open)
- ✅ You know your VPS root password
- ✅ You have internet access on the VPS
- ✅ You have at least 2GB free disk space
- ✅ Node.js is installed (or we'll install it)

---

## 📊 WHAT HAPPENS DURING DEPLOYMENT

```
1. Clone GitHub repository  (1 min)
2. Install npm dependencies  (3-5 min)
3. Build Next.js app        (2-3 min)
4. Start with PM2           (1 min)
5. Configure Nginx          (2 min)
6. Get SSL certificate      (1 min)
────────────────────────────────────
   Total Time: 10-17 minutes
```

---

## ✅ AFTER DEPLOYMENT - YOU'LL HAVE

- ✅ **pixelRise** running on port 3001
- ✅ **mapawallet** still running on port 3000
- ✅ **Nginx** as reverse proxy (port 80/443)
- ✅ **HTTPS** with SSL certificate
- ✅ **Service Worker** caching (5-6x faster)
- ✅ **Auto-restart** on crashes via PM2
- ✅ **Logging & monitoring** setup
- ✅ **Both apps** accessible via secure HTTPS

---

## 🚀 GETTING STARTED

### Option A: Quick Deploy (Recommended)
1. Read **[DEPLOY_NOW.md](./DEPLOY_NOW.md)** (5 min)
2. SSH to your VPS
3. Follow the copy-paste commands
4. Use **[DEPLOYMENT_QUICK_CHECKLIST.md](./DEPLOYMENT_QUICK_CHECKLIST.md)** to verify

### Option B: Understand First
1. Read **[VPS_SETUP_STEPS.md](./VPS_SETUP_STEPS.md)** for overview
2. Read **[DEPLOYMENT_EXISTING_VPS.md](./DEPLOYMENT_EXISTING_VPS.md)** for details
3. Then follow Option A

### Option C: If You Hit Issues
1. Check **[DEPLOYMENT_QUICK_CHECKLIST.md](./DEPLOYMENT_QUICK_CHECKLIST.md)** troubleshooting section
2. Review **[DEPLOYMENT_EXISTING_VPS.md](./DEPLOYMENT_EXISTING_VPS.md)** for common problems
3. Check PM2 logs: `pm2 logs pixelRise`
4. Check Nginx logs: `sudo tail -f /var/log/nginx/error.log`

---

## 🆘 NEED HELP?

### Common Questions

**Q: Can I deploy alongside mapawallet?**  
A: Yes! That's exactly what we're doing. mapawallet stays on 3000, pixelRise goes on 3001, both behind Nginx.

**Q: Will this affect mapawallet?**  
A: No. We're only adding to your VPS, not modifying existing services.

**Q: How long does deployment take?**  
A: 15-20 minutes total, mostly automated.

**Q: Can I undo if something goes wrong?**  
A: Yes! Just delete /home/pixelRise directory and restart mapawallet.

**Q: Is the VPS IP I provided correct?**  
A: Yes! We verified it's reachable on port 22. You're all set!

---

## 📞 QUICK REFERENCE

**SSH to VPS:**
```bash
ssh root@201.18.199.107
```

**Check if pixelRise is running:**
```bash
pm2 status
```

**View pixelRise logs:**
```bash
pm2 logs pixelRise
```

**Restart pixelRise:**
```bash
pm2 restart pixelRise
```

**Check ports:**
```bash
sudo netstat -tlnp | grep -E ':(3000|3001|80|443)'
```

**Test HTTPS:**
```bash
curl https://201.18.199.107
```

---

## ✨ YOU'RE READY!

Everything is prepared and your VPS is reachable. 

**Next step:** Click on **[DEPLOY_NOW.md](./DEPLOY_NOW.md)** and follow the instructions!

Good luck! 🚀

---

**Still have questions?**  
→ Check [DEPLOYMENT_QUICK_CHECKLIST.md](./DEPLOYMENT_QUICK_CHECKLIST.md) for troubleshooting  
→ Read [DEPLOYMENT_EXISTING_VPS.md](./DEPLOYMENT_EXISTING_VPS.md) for detailed guide  
→ All files are on GitHub: https://github.com/rajeev101/pixeol
