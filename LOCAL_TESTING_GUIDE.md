# 🧪 LOCAL TESTING GUIDE - PageSpeed Optimization

## ✅ Local Preview Server Running

Your optimized build is now running at:
```
http://localhost:4173/
```

---

## 📝 Testing Checklist (Before PageSpeed)

### Step 1: Manual Testing
Open http://localhost:4173/ in your browser and verify:

- [ ] **Page loads quickly**
- [ ] **Hero image displays immediately**
- [ ] **Search form works**
- [ ] **Category cards load properly**
- [ ] **Images load smoothly**
- [ ] **Click buttons and verify no errors**
- [ ] **Scroll down - images lazy load**
- [ ] **No console errors** (Open DevTools: F12 → Console)
- [ ] **Mobile responsive** (DevTools → Toggle device toolbar)

### Step 2: Check DevTools Performance

1. Open http://localhost:4173/
2. Press **F12** to open DevTools
3. Go to **Performance** tab
4. Click **Record** (red dot)
5. Refresh the page (Ctrl+R)
6. Wait 3-5 seconds
7. Click **Record** again to stop
8. Analyze results:
   - Look for **FCP** (First Contentful Paint) - should be fast
   - Look for **LCP** (Largest Contentful Paint) - should be <2.5s
   - Check for **layout shifts** in the timeline

### Step 3: Check Network Tab

1. Open DevTools (F12)
2. Go to **Network** tab
3. Refresh the page
4. Check file sizes and load times:
   - JavaScript files should be minified
   - CSS should be minified
   - Images should load with lazy loading

---

## 🧪 Testing Options for PageSpeed

Since PageSpeed Insights can't access localhost directly, here are your options:

### Option 1: Deploy to Staging Server (Recommended for Testing)
**Best for**: Getting accurate PageSpeed scores before production

```bash
# Deploy to a staging/testing domain
# Example: staging.tressmee.com or test.tressmee.com

1. Upload /dist/public/* to a staging server
2. Run PageSpeed Insights: https://pagespeed.web.dev
3. Enter: https://staging.tressmee.com (or your staging URL)
4. Get full scores and insights
5. If good, deploy to production domain
```

### Option 2: Use ngrok for Tunneling (Advanced)
**Best for**: Quick testing without deployment

```bash
# Install ngrok: https://ngrok.com/download

# In a new terminal:
ngrok http 4173

# This gives you a public URL like: https://xxxx-xx-xxx-x.ngrok.io
# Then test in PageSpeed Insights

# Note: ngrok URL changes each time you restart
```

### Option 3: Use Lighthouse in DevTools (Quick Local Test)
**Best for**: Quick performance check

```bash
1. Open http://localhost:4173/
2. Press F12 (DevTools)
3. Go to "Lighthouse" tab
4. Click "Analyze page load"
5. Get local performance score
6. Note: This uses Lighthouse (similar to PageSpeed)
```

### Option 4: Direct Deployment (If Ready)
**Best for**: Final testing on live domain

```bash
1. Deploy /dist/public/* to production
2. Go to https://pagespeed.web.dev
3. Enter: https://tressmee.com
4. Get live scores
```

---

## 🎯 Recommended Testing Flow

### For Safe Testing (No Production Risk):

```
1. Test Locally
   ↓ npm run preview at http://localhost:4173/
   ↓ Verify features work (checklist above)
   ↓ Check DevTools Performance & Network tabs
   ↓

2. Deploy to Staging
   ↓ Upload to staging.tressmee.com (or similar)
   ↓ Test at staging domain
   ↓ Run PageSpeed Insights on staging
   ↓

3. Review Results
   ↓ Check mobile score (should be 60-75)
   ↓ Check desktop score (should be 85-92)
   ↓ Review recommendations
   ↓

4. Deploy to Production
   ↓ Upload /dist/public/* to main domain
   ↓ Verify https://tressmee.com works
   ↓ Run PageSpeed Insights on production
   ↓ Monitor for 2-4 weeks
```

---

## 📊 Lighthouse in DevTools (Quick Test)

### How to Run Lighthouse Locally:

1. Visit: http://localhost:4173/
2. Press **F12** to open DevTools
3. Click the **Lighthouse** tab (right panel)
4. Click **Analyze page load**
5. Wait 30-60 seconds for analysis
6. See your local Lighthouse score

**Note**: Lighthouse score is similar to PageSpeed, but may vary slightly because:
- Local network is faster than real user conditions
- PageSpeed tests from Google's servers (different conditions)
- Real website conditions vary

---

## 🔍 What to Look For in Results

### Mobile Performance Expectations:
```
✅ Performance Score: 60-75 (was 28)
✅ LCP: <2.5 seconds
✅ FID: <100ms  
✅ CLS: <0.1
```

### Desktop Performance Expectations:
```
✅ Performance Score: 85-92 (was 77)
✅ Same metrics improved
```

### If Scores Are Lower:
- Check for console errors (F12 → Console)
- Verify CSS/JS are minified
- Check image sizes
- Test on real network (not localhost)

---

## 🚀 Ready to Deploy?

### If Local Tests Look Good:

**Option A: Safe Route (Recommended)**
1. Set up staging server (subdomain)
2. Deploy there first
3. Test with PageSpeed on staging
4. Then deploy to production

**Option B: Direct Deploy**
1. Deploy to production directly
2. Wait 2-3 minutes
3. Test with PageSpeed
4. If issues, rollback

---

## 📱 Mobile Testing

### Test on Actual Mobile Device:

1. Find your computer's IP:
   ```powershell
   ipconfig
   # Look for "IPv4 Address" (usually 192.168.x.x)
   ```

2. Visit from phone on same network:
   ```
   http://YOUR_IP:4173/
   ```

3. Test:
   - Load speed
   - Responsiveness
   - All features work
   - Images load properly

---

## 🔧 Troubleshooting Local Testing

### Issue: "Cannot reach localhost:4173"
**Solution**: 
```bash
# Make sure server is running:
npm run preview

# Should see:
# ➜  Local:   http://localhost:4173/
```

### Issue: "Blank page / images not loading"
**Solution**:
```bash
# Rebuild and restart:
npm run build
npm run preview
```

### Issue: "DevTools Lighthouse not available"
**Solution**:
- Use Chrome/Chromium browser
- Edge also works
- Firefox has different tools

### Issue: "Still seeing old cached version"
**Solution**:
- Hard refresh: Ctrl+Shift+Delete (clear cache)
- Or Ctrl+F5 (hard refresh)
- Or Incognito mode (Ctrl+Shift+N)

---

## 📈 Monitoring the Preview Server

### Check if server is running:
```powershell
# In PowerShell:
netstat -ano | findstr "4173"

# Should show the process is listening
```

### Stop the preview server:
```
In the terminal running "npm run preview"
Press: Ctrl+C
```

### Restart:
```bash
npm run preview
```

---

## 💾 Saving Test Results

When you get PageSpeed results, save them:

1. Go to PageSpeed Insights result page
2. Screenshot the scores
3. Save mobile score screenshot
4. Save desktop score screenshot
5. Note the date and URL tested
6. Compare with "before" scores (28 mobile, 77 desktop)

---

## ✅ Final Checklist Before Production

- [ ] Local preview server runs without errors
- [ ] All pages load and work correctly
- [ ] No console errors (F12 → Console)
- [ ] Images load properly
- [ ] Mobile responsive looks good
- [ ] Lighthouse score shows improvement
- [ ] You've tested on actual mobile device (if possible)
- [ ] No broken links
- [ ] Forms/buttons respond correctly

---

## 🚀 When Ready to Go Live

```bash
# 1. Stop local preview
# (Ctrl+C in the terminal running npm run preview)

# 2. Deploy /dist/public/* to your server

# 3. Test live at https://tressmee.com

# 4. Run PageSpeed Insights:
# Visit: https://pagespeed.web.dev
# Enter: https://tressmee.com
# Wait: 2-3 minutes for results
```

---

## 📞 Need Help?

### Issues with Local Testing?
- Check terminal for error messages
- Clear browser cache (Ctrl+Shift+Delete)
- Rebuild: `npm run build`

### Ready for Production?
- Follow deployment checklist above
- Have /dist/public/* ready
- Know your server upload method
- Have backup of current production

---

## 🎯 Summary

✅ **Preview server running** at http://localhost:4173/  
✅ **All files built and ready** in /dist/public/  
✅ **Ready to test locally** before production  
✅ **Recommendations provided** for safe deployment  

**Next Step**: Choose your testing approach and deploy when ready!

