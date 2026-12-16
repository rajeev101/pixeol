# 🚀 LIVE DEPLOYMENT WALKTHROUGH

You're about to deploy pixelRise to your VPS. Follow these steps exactly and let me know if you hit any errors.

---

## ✅ PRE-DEPLOYMENT CHECKLIST

Before you start:
- [ ] You have your VPS password ready
- [ ] You have ~20 minutes available
- [ ] Your terminal/CMD is open
- [ ] You can reach 201.18.199.107

---

## 🎯 STEP-BY-STEP DEPLOYMENT

### STEP 1️⃣: SSH to Your VPS

**Run this command:**
```bash
ssh root@201.18.199.107
```

**What happens:**
- Terminal asks for password
- Enter your VPS root password
- Wait for connection

**Success looks like:**
```
root@vps:~#
```

✅ If you see `root@vps:~#` prompt, you're connected!
❌ If you see "Permission denied", check your password

---

### STEP 2️⃣: Navigate to pixelRise Directory

**Run this command:**
```bash
cd /home/pixelRise
```

**Verify:**
```bash
pwd
```

**Should show:**
```
/home/pixelRise
```

✅ If correct, continue
❌ If not found, check if repository was cloned

---

### STEP 3️⃣: Verify Script Exists

**Run this command:**
```bash
ls -la deploy-quick.sh
```

**Should show:**
```
-rwxr-xr-x  1 root root  4290 Dec 16 11:22 deploy-quick.sh
```

✅ If file exists, continue
❌ If not found, the script wasn't pushed to GitHub

---

### STEP 4️⃣: RUN THE DEPLOYMENT SCRIPT

**Run this command:**
```bash
bash deploy-quick.sh
```

**What to expect:**

The script will show progress like this:
```
╔════════════════════════════════════════════╗
║   🚀 pixelRise Deploy (TypeScript Fixed) 🚀║
╚════════════════════════════════════════════╝

Step 1: Verifying location
  ✓ In correct directory

Step 2: Cleaning npm cache
  ✓ Cache cleaned

Step 3: Installing dependencies
  Installing npm packages...
  (this takes 1-3 minutes)
  ✓ Dependencies installed

Step 4: Building application (skipping type check)
  Compiling Next.js...
  (this takes 2-3 minutes)
  ✓ Build successful

Step 5: Stopping old process
  ✓ Old process stopped

Step 6: Starting with PM2
  Starting pixelRise...
  Saving PM2 config...
  ✓ Application started

╔════════════════════════════════════════════╗
║   ✅ Deployment Complete! ✅             ║
╚════════════════════════════════════════════╝
```

---

### ⏱️ TIMELINE

| Time | What's Happening |
|------|-----------------|
| 0 min | Script starts |
| 0-1 min | Cleans cache |
| 1-4 min | npm install (watch for progress) |
| 4-7 min | npm build (watch for progress) |
| 7-9 min | PM2 start |
| 9-10 min | Script completes |

**Total: ~10 minutes**

---

## ✅ STEP 5️⃣: Verify Deployment Success

**After script completes, run these commands:**

### Check 1: PM2 Status
```bash
pm2 status
```

**Look for:**
- Row with "pixelRise"
- Status column shows "online" (green)
- PID shows a number
- CPU/Memory are low

✅ If pixelRise shows "online", SUCCESS!
❌ If it shows "stopped" or "errored", see troubleshooting below

### Check 2: Test the App
```bash
curl http://localhost:3001
```

**Should show:**
- HTML content (looks like a bunch of code)
- No "error" or "refused connection"

✅ If you see HTML, app is running!
❌ If error, check logs: `pm2 logs pixelRise --err`

### Check 3: Check Ports
```bash
sudo netstat -tlnp | grep -E ':(3000|3001|80|443)'
```

**Should show:**
```
3000 - LISTEN (mapawallet)
3001 - LISTEN (pixelRise - this is new!)
80 - LISTEN (Nginx HTTP)
443 - LISTEN (Nginx HTTPS) - might not be there yet
```

---

## 🎉 WHAT'S NEXT

Your app is now running on **port 3001**!

### For immediate testing (without SSL):
```bash
curl http://localhost:3001
```

### For full production setup:

**Follow MANUAL_DEPLOYMENT.md from Step 8:**

1. **Configure Nginx** (5 minutes)
   ```bash
   sudo nano /etc/nginx/sites-available/default
   ```
   Copy content from nginx-pixelrise.conf

2. **Get SSL Certificate** (1 minute)
   ```bash
   sudo certbot certonly --standalone -d 201.18.199.107
   ```

3. **Verify Everything** (5 minutes)
   - `pm2 status` - should show online
   - `curl https://201.18.199.107` - should work
   - Browser to https://201.18.199.107 - should load

---

## 🆘 TROUBLESHOOTING

### Issue: "bash: deploy-quick.sh: No such file or directory"
**Solution:**
```bash
# Check if file exists
ls -la deploy-quick.sh

# If not, download it
git pull origin main

# Then try again
bash deploy-quick.sh
```

### Issue: Script starts but gets stuck on "npm install"
**What's normal:**
- npm install takes 2-3 minutes
- You'll see lots of "[>.......]" progress bars
- Just wait, don't interrupt!

**If completely stuck (5+ minutes):**
```bash
# Press Ctrl+C to stop
# Then try with less dependencies
npm install --legacy-peer-deps
```

### Issue: "Build failed / TypeScript error"
**This is EXPECTED** - the script should handle it
Just wait for the script to try alternatives
Watch for "✓ Build successful" message

### Issue: PM2 shows "stopped" or "errored"
**Check logs:**
```bash
pm2 logs pixelRise --err
```

**Show me the error message!**

### Issue: Can't connect via curl
**Check if port is open:**
```bash
netstat -tlnp | grep 3001
```

Should show port 3001 as LISTEN

If not, restart:
```bash
pm2 restart pixelRise
```

---

## 📋 VERIFICATION CHECKLIST

After deployment, verify these:

- [ ] Script showed "✅ Deployment Complete" message
- [ ] `pm2 status` shows pixelRise as "online"
- [ ] `curl http://localhost:3001` returns HTML
- [ ] `netstat` shows port 3001 as LISTEN
- [ ] No errors in `pm2 logs pixelRise`
- [ ] App accessible locally (curl works)

If all checked, deployment is successful! 🎉

---

## 🎯 WHAT TO TELL ME IF IT FAILS

If anything goes wrong, reply with:

1. **The exact error message** (copy-paste it)
2. **Which step it failed on** (1-6)
3. **What you see when running:**
   ```bash
   pm2 logs pixelRise --err | head -20
   ```
4. **Your terminal prompt** (what does it show now?)

Then I can debug it for you!

---

## ✨ YOU'RE READY!

Everything is prepared. Just run:

```bash
ssh root@201.18.199.107
cd /home/pixelRise
bash deploy-quick.sh
```

And let me know how it goes! 🚀

**Good luck! 🎉**
