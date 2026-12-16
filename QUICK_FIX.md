# 🎯 QUICK REFERENCE CARD

## ⚡ The Fix (Copy & Paste)

```bash
ssh root@201.18.199.107
cd /home/pixelRise
bash deploy-quick.sh
```

Done! Wait ~10 minutes.

---

## ✅ Verify It's Working

```bash
pm2 status
curl http://localhost:3001
```

Both should succeed.

---

## 📖 Need Help?

| File | Purpose | Time |
|------|---------|------|
| `DEPLOYMENT_ERROR_FIXED.md` | Complete guide | 10 min |
| `FIX_DEPLOY_ERROR.md` | Quick explanation | 2 min |
| `MANUAL_DEPLOYMENT.md` | Step-by-step manual | 20 min |

---

## 🎁 After App is Running

```bash
# 1. Configure Nginx (see MANUAL_DEPLOYMENT.md Step 8)
sudo nano /etc/nginx/sites-available/default

# 2. Get SSL (see MANUAL_DEPLOYMENT.md Step 10)
sudo certbot certonly --standalone -d 201.18.199.107

# 3. Done!
pm2 status
```

---

## 🆘 If Something Goes Wrong

```bash
# Check logs
pm2 logs pixelRise --err

# Restart
pm2 restart pixelRise

# Check port
lsof -i :3001
```

---

**That's it! You've got this! 🚀**
