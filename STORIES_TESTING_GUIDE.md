# Stories Feature Testing Guide

## 🚀 Quick Start

### 1. Start Both Servers
```bash
# Backend (from tressmee-backend directory)
npm run dev

# Frontend (from Tressme directory)  
npm run dev
```

### 2. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000

## 🧪 Testing the Stories Feature

### For Professionals (Story Creators)

#### Step 1: Login as a Professional
1. Go to http://localhost:3000/login
2. Login with a professional account
3. Navigate to your profile: http://localhost:3000/my-profile

#### Step 2: Upload Your First Story
1. **Look for the Stories Ring**: Your profile image should now have a clickable stories indicator
2. **Click on Profile Image**: This opens the stories modal
3. **Add Story**: Click "Add Your First Story" or the "+" button
4. **Upload Video**: 
   - Select a video file (max 15 seconds, 50MB)
   - Supported formats: MP4, MOV, AVI
   - Wait for upload to complete
5. **Verify Upload**: Your story should now appear in the stories modal

#### Step 3: Test Story Features
- **View Stories**: Click on your profile image to view uploaded stories
- **Navigation**: Use click/swipe to navigate between stories
- **Auto-Play**: Stories should auto-play when opened
- **Progress Bar**: Watch the progress bar at the top

### For Clients (Story Viewers)

#### Step 1: Login as a Client
1. Go to http://localhost:3000/login
2. Login with a client account
3. Search for professionals or go to a professional's profile

#### Step 2: View Professional Stories
1. **Find Stories Ring**: Look for professionals with stories (colored ring around profile image)
2. **Click Profile Image**: Opens the stories modal
3. **View Stories**: Watch the professional's stories
4. **Navigation**: Click or swipe to navigate between stories

## 🔧 API Testing

### Test Stories API Endpoints

#### 1. Get Stories (Public)
```bash
curl -X GET http://localhost:8000/api/v1/professionals/{professionalId}/stories
```

#### 2. Upload Story (Professional Only)
```bash
curl -X POST http://localhost:8000/api/v1/professionals/me/stories \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "storyVideo=@/path/to/video.mp4"
```

#### 3. View Story (Authenticated)
```bash
curl -X POST http://localhost:8000/api/v1/professionals/stories/{storyId}/view \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### 4. Get Story Analytics (Professional Only)
```bash
curl -X GET http://localhost:8000/api/v1/professionals/me/stories/analytics \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 🎯 Expected Behavior

### Profile Image Changes
- **With Stories**: Colored gradient ring around profile image
- **Without Stories**: Normal profile image (no ring)
- **Hover Effect**: Play icon appears on hover when stories exist

### Stories Modal
- **Full Screen**: Stories open in full-screen modal
- **Progress Bars**: Top of screen shows story progress
- **Navigation**: Click left/right sides to navigate
- **Auto-Play**: Stories play automatically
- **Close**: Click X or wait for all stories to finish

### Upload Process
- **File Validation**: Only video files accepted
- **Size Limit**: Maximum 50MB
- **Duration Limit**: Maximum 15 seconds
- **Thumbnail Generation**: Automatic thumbnail creation
- **Upload Progress**: Loading indicator during upload

### Story Lifecycle
- **Active**: Stories are visible for 24 hours
- **Expired**: Stories automatically delete after 24 hours
- **View Tracking**: System tracks who viewed each story
- **Analytics**: Professionals can see view counts

## 🐛 Troubleshooting

### Common Issues

#### 1. Stories Ring Not Appearing
- **Check**: Professional has uploaded stories
- **Check**: Stories haven't expired (24-hour limit)
- **Check**: Browser cache (try hard refresh)

#### 2. Upload Fails
- **Check**: File size (max 50MB)
- **Check**: Video duration (max 15 seconds)
- **Check**: File format (MP4, MOV, AVI)
- **Check**: Backend server is running
- **Check**: R2 configuration

#### 3. Stories Not Loading
- **Check**: Backend API is responding
- **Check**: Database connection
- **Check**: R2 storage configuration
- **Check**: Network connectivity

#### 4. Video Playback Issues
- **Check**: Video format compatibility
- **Check**: Browser video codec support
- **Check**: R2 CDN accessibility

### Debug Steps

#### 1. Check Backend Logs
```bash
# In backend terminal, look for:
- Story upload logs
- API request logs
- Error messages
```

#### 2. Check Frontend Console
```bash
# In browser dev tools:
- Network tab for API calls
- Console for JavaScript errors
- Application tab for local storage
```

#### 3. Test API Directly
```bash
# Use the test script:
node test-stories-api.js
```

## 📊 Success Criteria

### ✅ Feature Working If:
- [ ] Profile images show stories ring when stories exist
- [ ] Clicking profile image opens stories modal
- [ ] Video upload works for professionals
- [ ] Stories play automatically in modal
- [ ] Navigation between stories works
- [ ] Stories expire after 24 hours
- [ ] View tracking works
- [ ] Analytics show correct data

### 🎉 Full Success If:
- [ ] All above criteria met
- [ ] No console errors
- [ ] Smooth user experience
- [ ] Responsive design works
- [ ] Fast video loading
- [ ] Proper error handling

## 🔄 Next Steps

After successful testing:
1. **Performance Optimization**: Monitor video loading times
2. **Analytics Enhancement**: Add more detailed metrics
3. **User Feedback**: Collect user experience feedback
4. **Feature Expansion**: Consider story reactions, comments, highlights
5. **Mobile Optimization**: Test on various mobile devices

## 📞 Support

If you encounter issues:
1. Check this troubleshooting guide
2. Review console logs
3. Test API endpoints directly
4. Verify server configurations
5. Check database connectivity
