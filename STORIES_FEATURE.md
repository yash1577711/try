# Instagram-Style Stories Feature

## Overview
The stories feature allows professionals to share short videos (up to 15 seconds) that clients can view by clicking on their profile image. Stories automatically expire after 24 hours, similar to Instagram stories.

## Features

### For Professionals
- **Upload Stories**: Upload short videos (max 15 seconds, 50MB)
- **Auto-Generated Thumbnails**: System automatically creates thumbnails from videos
- **View Analytics**: Track story views and engagement
- **Auto-Expiration**: Stories automatically delete after 24 hours
- **Profile Integration**: Stories indicator appears on profile image

### For Clients
- **View Stories**: Click on professional's profile image to view stories
- **Story Navigation**: Swipe or click to navigate between stories
- **View Tracking**: System tracks which stories you've viewed
- **Responsive Design**: Works on all device sizes

## Technical Implementation

### Frontend Components
- **`Stories.tsx`**: Main stories modal with video playback
- **`StoryIndicator.tsx`**: Profile image with stories ring indicator
- **Integration**: Added to `MyProfile.tsx` and `StylistProfile.tsx`

### Backend API
- **Story Model**: MongoDB model with TTL index for auto-deletion
- **Video Processing**: FFmpeg integration for thumbnails and duration
- **Cloud Storage**: R2 integration for video storage
- **View Tracking**: Analytics for story engagement

### API Endpoints
```
GET /api/v1/professionals/:professionalId/stories - Get stories for a professional
POST /api/v1/professionals/me/stories - Upload a new story (Professional only)
DELETE /api/v1/professionals/me/stories/:storyId - Delete a story (Professional only)
POST /api/v1/professionals/stories/:storyId/view - Record a story view
GET /api/v1/professionals/me/stories/analytics - Get story analytics (Professional only)
```

## Usage

### For Professionals
1. Go to your profile page (`/my-profile`)
2. Click on your profile image (now has a stories ring if you have stories)
3. Click "Add Your First Story" or the "+" button
4. Upload a video (max 15 seconds, 50MB)
5. Story will be visible to clients for 24 hours

### For Clients
1. Visit any professional's profile
2. Click on their profile image (shows stories ring if they have stories)
3. View their stories in full-screen modal
4. Navigate between stories by clicking or swiping

## File Structure
```
client/src/
├── components/
│   ├── Stories.tsx              # Main stories modal
│   └── StoryIndicator.tsx       # Profile image with stories indicator
├── pages/
│   ├── MyProfile.tsx            # Updated with stories integration
│   └── StylistProfile.tsx       # Updated with stories integration
└── api/
    └── professionalApi.js       # Added stories API methods

backend/src/
├── models/
│   └── Story.model.js           # Story MongoDB model
├── controllers/
│   └── story.controller.js      # Story API controllers
├── services/
│   └── r2.service.js            # Added story upload function
└── api/
    └── story.routes.js          # Story API routes
```

## Dependencies
- **Frontend**: React, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express, MongoDB, FFmpeg, Cloudflare R2
- **Video Processing**: fluent-ffmpeg for thumbnails and duration

## Security & Performance
- **File Validation**: Video type and size validation
- **Auto-Cleanup**: Stories automatically delete after 24 hours
- **View Tracking**: Prevents duplicate view counting
- **CDN Storage**: Videos served from Cloudflare R2 for fast delivery
- **Responsive Design**: Optimized for all device sizes

## Future Enhancements
- Story reactions and comments
- Story highlights (permanent stories)
- Story scheduling
- Advanced analytics dashboard
- Story templates and filters
