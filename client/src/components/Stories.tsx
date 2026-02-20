import React, { useState, useEffect, useRef } from 'react';
import { X, Play, Pause, Plus, Video, Camera, Upload, Type, Smile, Heart, MessageCircle, Send, Volume2, VolumeX, ChevronLeft, ChevronRight } from 'lucide-react';
import { useToast } from '@/contexts/ToastContext';
import professionalApi from '@/api/professionalApi';
import { useProfessionalPlan } from '@/hooks/useProfessionalPlan';
import FeatureLock from '@/components/FeatureLock';
import { useLanguage } from '@/contexts/LanguageContext';

interface Story {
  _id: string;
  mediaUrl: string;
  mediaType: 'photo' | 'video';
  thumbnailUrl?: string;
  createdAt: string;
  duration?: number;
  views?: number;
  text?: string;
  textColor?: string;
  textPosition?: { x: number; y: number };
  reactions?: { emoji: string; count: number }[];
  replies?: { user: string; message: string; timestamp: string }[];
}

interface StoriesProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  isOwnProfile?: boolean;
}

const Stories: React.FC<StoriesProps> = ({ isOpen, onClose, userId, isOwnProfile = false }) => {
  const { isPro } = useProfessionalPlan();
  const { t } = useLanguage();
  const [stories, setStories] = useState<Story[]>([]);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [showTextEditor, setShowTextEditor] = useState(false);
  const [storyText, setStoryText] = useState('');
  const [textColor, setTextColor] = useState('#FFFFFF');
  const [showReactions, setShowReactions] = useState(false);
  const [showReplies, setShowReplies] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [isMuted, setIsMuted] = useState(true);
  const [userPaused, setUserPaused] = useState(false);
  const [photoDisplayTime, setPhotoDisplayTime] = useState(0);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressInterval = useRef<NodeJS.Timeout | null>(null);
  const photoDisplayInterval = useRef<NodeJS.Timeout | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const { addToast } = useToast();

  // Load stories when modal opens
  useEffect(() => {
    if (isOpen) {
      loadStories();
    }
  }, [isOpen, userId]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (!isOpen) return;
      
      switch (event.key) {
        case 'ArrowLeft':
          event.preventDefault();
          prevStory();
          break;
        case 'ArrowRight':
          event.preventDefault();
          nextStory();
          break;
        case 'Escape':
          event.preventDefault();
          onClose();
          break;
        case ' ':
          event.preventDefault();
          togglePlayPause();
          break;
        case 'm':
        case 'M':
          event.preventDefault();
          toggleAudio();
          break;
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyPress);
      return () => document.removeEventListener('keydown', handleKeyPress);
    }
  }, [isOpen, currentStoryIndex, isPlaying, isMuted]);

  // Handle video playback
  useEffect(() => {
    if (isOpen && stories.length > 0 && videoRef.current) {
      const video = videoRef.current;
      
      const handleTimeUpdate = () => {
        if (video.duration) {
          setProgress((video.currentTime / video.duration) * 100);
        }
      };

      const handleEnded = () => {
        nextStory();
      };

      video.addEventListener('timeupdate', handleTimeUpdate);
      video.addEventListener('ended', handleEnded);

      return () => {
        video.removeEventListener('timeupdate', handleTimeUpdate);
        video.removeEventListener('ended', handleEnded);
      };
    }
  }, [isOpen, stories, currentStoryIndex]);

  // Handle audio state changes
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
    }
  }, [isMuted]);

  // Handle photo display timing
  useEffect(() => {
    if (isOpen && stories.length > 0 && currentStory) {
      if (currentStory.mediaType === 'photo') {
        setPhotoDisplayTime(0);
        
        // Start photo display timer
        photoDisplayInterval.current = setInterval(() => {
          setPhotoDisplayTime(prev => {
            const newTime = prev + 0.1;
            if (newTime >= 60) { // 60 seconds for photos
              nextStory();
              return 60;
            }
            return newTime;
          });
        }, 100);

        return () => {
          if (photoDisplayInterval.current) {
            clearInterval(photoDisplayInterval.current);
          }
        };
      } else {
        // Clear photo timer for videos
        if (photoDisplayInterval.current) {
          clearInterval(photoDisplayInterval.current);
        }
        setPhotoDisplayTime(0);
      }
    }
  }, [isOpen, currentStoryIndex, stories]);

  const loadStories = async () => {
    try {
      setIsLoading(true);
      const response = await professionalApi.getStories(userId);
      const storiesData = response.data.data || [];
      setStories(storiesData);
      setCurrentStoryIndex(0);
      setUserPaused(false);
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'Failed to load stories'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const nextStory = () => {
    if (currentStoryIndex < stories.length - 1) {
      setCurrentStoryIndex(currentStoryIndex + 1);
      setProgress(0);
      setPhotoDisplayTime(0);
      setUserPaused(false);
    } else {
      onClose();
    }
  };

  const prevStory = () => {
    if (currentStoryIndex > 0) {
      setCurrentStoryIndex(currentStoryIndex - 1);
      setProgress(0);
      setPhotoDisplayTime(0);
      setUserPaused(false);
    }
  };

  const togglePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setUserPaused(true);
      } else {
        videoRef.current.play();
        setUserPaused(false);
      }
      setIsPlaying(!isPlaying);
    } else {
    }
  };

  const toggleAudio = () => {
    if (videoRef.current) {
      const newMutedState = !isMuted;
      videoRef.current.muted = newMutedState;
      setIsMuted(newMutedState);
    }
  };

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      addToast({
        type: 'error',
        title: 'Invalid File',
        message: 'Please select an image file'
      });
      return;
    }

    // Validate file size (max 10MB for photos)
    if (file.size > 10 * 1024 * 1024) {
      addToast({
        type: 'error',
        title: 'File Too Large',
        message: 'Photo must be less than 10MB'
      });
      return;
    }

    try {
      setUploadingVideo(true);
      
      // Get presigned URL for direct R2 upload
      const presignedResponse = await professionalApi.getPresignedUploadUrl(file.name, file.type);
      const responseData = presignedResponse.data.data;
      
      // Handle nested object structure from backend
      let uploadUrl;
      if (responseData.uploadUrl && typeof responseData.uploadUrl === 'object') {
        uploadUrl = responseData.uploadUrl.uploadUrl;
      } else {
        uploadUrl = responseData.uploadUrl;
      }
      
      if (typeof uploadUrl !== 'string') {
        throw new Error('Upload URL is not a string: ' + JSON.stringify(uploadUrl));
      }
      
      // Upload directly to R2
      const uploadResponse = await fetch(uploadUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
        },
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload to R2');
      }

      // Use the public URL provided by backend
      const mediaUrl = responseData.publicUrl;
      
      // Confirm upload and create database record
      await professionalApi.confirmStoryUpload(mediaUrl, 'photo', 60, null);
      
      addToast({
        type: 'success',
        title: 'Success',
        message: 'Photo uploaded successfully!'
      });

      setShowUploadModal(false);
      loadStories(); // Reload stories
    } catch (error) {
      
      const errorMessage = error.response?.data?.message || 'Failed to upload photo. Please try again.';
      addToast({
        type: 'error',
        title: 'Upload Failed',
        message: errorMessage
      });
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleVideoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('video/')) {
      addToast({
        type: 'error',
        title: 'Invalid File',
        message: 'Please select a video file'
      });
      return;
    }

    // Validate file size (max 100MB for 3-minute videos)
    if (file.size > 100 * 1024 * 1024) {
      addToast({
        type: 'error',
        title: 'File Too Large',
        message: 'Video must be less than 100MB'
      });
      return;
    }

    // Validate duration (max 3 minutes for stories)
    const video = document.createElement('video');
    video.preload = 'metadata';
    
    video.onloadedmetadata = async () => {
      if (video.duration > 180) {
        addToast({
          type: 'error',
          title: 'Video Too Long',
          message: 'Stories must be 3 minutes or less'
        });
        return;
      }

      try {
        setUploadingVideo(true);
        
        // Get presigned URL for direct R2 upload
        const presignedResponse = await professionalApi.getPresignedUploadUrl(file.name, file.type);
        const responseData = presignedResponse.data.data;
        
        // Handle nested object structure from backend
        let uploadUrl;
        if (responseData.uploadUrl && typeof responseData.uploadUrl === 'object') {
          // If uploadUrl is an object, extract the actual URL
          uploadUrl = responseData.uploadUrl.uploadUrl;
        } else {
          // If uploadUrl is already a string
          uploadUrl = responseData.uploadUrl;
        }
        
        if (typeof uploadUrl !== 'string') {
          throw new Error('Upload URL is not a string: ' + JSON.stringify(uploadUrl));
        }
        
        // Upload directly to R2
        const uploadResponse = await fetch(uploadUrl, {
          method: 'PUT',
          body: file,
          headers: {
            'Content-Type': file.type,
          },
        });

        if (!uploadResponse.ok) {
          throw new Error('Failed to upload to R2');
        }

        // Use the public URL provided by backend (same format as images)
        const mediaUrl = responseData.publicUrl;
        
        // Confirm upload and create database record
        await professionalApi.confirmStoryUpload(mediaUrl, 'video', video.duration, null);
        
        addToast({
          type: 'success',
          title: 'Success',
          message: 'Story uploaded successfully to R2!'
        });

        setShowUploadModal(false);
        loadStories(); // Reload stories
      } catch (error) {
        addToast({
          type: 'error',
          title: 'Upload Failed',
          message: 'Failed to upload story. Please try again.'
        });
      } finally {
        setUploadingVideo(false);
      }
    };

    video.src = URL.createObjectURL(file);
  };

  // Camera recording functions
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 720, height: 1280 }, 
        audio: true 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      
      setShowCamera(true);
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Camera Error',
        message: 'Could not access camera. Please check permissions.'
      });
    }
  };

  const startRecording = async () => {
    try {
      const stream = videoRef.current?.srcObject as MediaStream;
      if (!stream) return;

      mediaRecorderRef.current = new MediaRecorder(stream);
      recordedChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        handleRecordedVideo(blob);
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setRecordingTime(0);

      // Start recording timer
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => {
          if (prev >= 180) {
            stopRecording();
            return 180;
          }
          return prev + 0.1;
        });
      }, 100);

    } catch (error) {
      addToast({
        type: 'error',
        title: 'Recording Error',
        message: 'Could not start recording'
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
    }
  };

  const handleRecordedVideo = async (blob: Blob) => {
    try {
      setUploadingVideo(true);
      
      // Get presigned URL for direct R2 upload
      const fileName = `story-${Date.now()}.webm`;
      const presignedResponse = await professionalApi.getPresignedUploadUrl(fileName, 'video/webm');
      const responseData = presignedResponse.data.data;
      
      // Handle nested object structure from backend
      let uploadUrl;
      if (responseData.uploadUrl && typeof responseData.uploadUrl === 'object') {
        // If uploadUrl is an object, extract the actual URL
        uploadUrl = responseData.uploadUrl.uploadUrl;
      } else {
        // If uploadUrl is already a string
        uploadUrl = responseData.uploadUrl;
      }
      
      if (typeof uploadUrl !== 'string') {
        throw new Error('Camera upload URL is not a string: ' + JSON.stringify(uploadUrl));
      }
      
      // Upload directly to R2
      const uploadResponse = await fetch(uploadUrl, {
        method: 'PUT',
        body: blob,
        headers: {
          'Content-Type': 'video/webm',
        },
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload to R2');
      }

      // Use the public URL provided by backend (same format as images)
      const mediaUrl = responseData.publicUrl;
      
      // Confirm upload and create database record
      await professionalApi.confirmStoryUpload(mediaUrl, 'video', recordingTime, null);
      
      addToast({
        type: 'success',
        title: 'Success',
        message: 'Story recorded and uploaded to R2!'
      });

      setShowCamera(false);
      setRecordingTime(0);
      loadStories();
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Upload Failed',
        message: 'Failed to upload story. Please try again.'
      });
    } finally {
      setUploadingVideo(false);
    }
  };

  const addReaction = async (emoji: string) => {
    if (!currentStory) return;
    
    try {
      await professionalApi.addStoryReaction(currentStory._id, emoji);
      loadStories(); // Reload to get updated reactions
    } catch (error) {
    }
  };

  const sendReply = async () => {
    if (!currentStory || !replyText.trim()) return;
    
    try {
      await professionalApi.addStoryReply(currentStory._id, replyText);
      setReplyText('');
      loadStories(); // Reload to get updated replies
    } catch (error) {
    }
  };

  if (!isOpen) return null;

  const currentStory = stories[currentStoryIndex];

  return (
    <>
      {/* Stories Modal */}
      <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-0 sm:p-4">
        <div className="relative w-full h-full sm:h-auto sm:max-w-md sm:max-h-[90vh] mx-auto bg-black sm:rounded-lg sm:overflow-hidden">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-2 right-2 sm:top-4 sm:right-4 z-10 text-white hover:text-gray-300 transition-colors p-1 sm:p-0"
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          {/* Progress Bars with Video Indicators (WhatsApp-style) */}
          {stories.length > 0 && (
            <div className="absolute top-2 left-2 right-2 sm:top-4 sm:left-4 sm:right-4 flex gap-1 z-10">
              {stories.map((story, index) => (
                <div
                  key={index}
                  className="flex-1 h-0.5 sm:h-1 bg-white bg-opacity-30 rounded-full overflow-hidden cursor-pointer relative"
                  onClick={() => setCurrentStoryIndex(index)}
                >
                  <div
                    className={`h-full bg-white transition-all duration-300 ${
                      index === currentStoryIndex ? 'animate-pulse' : ''
                    }`}
                    style={{
                      width: index < currentStoryIndex ? '100%' : 
                             index === currentStoryIndex ? 
                               (currentStory?.mediaType === 'photo' ? `${(photoDisplayTime / 60) * 100}%` : `${progress}%`) 
                               : '0%'
                    }}
                  />
                  {/* Video Indicator (WhatsApp-style) - small icon on the bar */}
                  {story.mediaType === 'video' && (
                    <div className="absolute top-1/2 right-1 -translate-y-1/2 opacity-70">
                      <Video className="w-2 h-2 sm:w-2.5 sm:h-2.5 text-white" fill="currentColor" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Story Content */}
          <div className="flex items-center justify-center h-full px-2 sm:px-4 md:px-8 lg:px-12">
            {isLoading ? (
              <div className="text-white text-center">
                <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-b-2 border-white mx-auto mb-3 sm:mb-4"></div>
                <p className="text-sm sm:text-base">{t('stories.loadingStories')}</p>
              </div>
            ) : stories.length === 0 ? (
              <div className="text-white text-center px-4 sm:px-6 md:px-8 lg:px-12 py-8 sm:py-12">
                <Video className="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 mx-auto mb-4 sm:mb-5 md:mb-6 opacity-50" />
                <p className="text-base sm:text-lg md:text-xl mb-3 sm:mb-4 md:mb-5">{t('stories.noStoriesYet')}</p>
                {isOwnProfile && (
                  <button
                    onClick={() => setShowUploadModal(true)}
                    className="bg-pink-500 hover:bg-pink-600 text-white px-5 sm:px-6 md:px-6 lg:px-6 py-2 sm:py-2.5 md:py-2.5 lg:py-2.5 text-sm sm:text-base md:text-base lg:text-base rounded-lg transition-colors"
                  >
                    {t('stories.addYourFirstStory')}
                  </button>
                )}
              </div>
            ) : currentStory ? (
              <div className="relative w-full h-full flex items-center justify-center">
                {currentStory.mediaType === 'video' ? (
                  <video
                    ref={videoRef}
                    src={currentStory.mediaUrl}
                    className="w-full h-full object-cover"
                    autoPlay
                    muted={isMuted}
                    loop={false}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      togglePlayPause();
                    }}
                  />
                ) : (
                  <img
                    src={currentStory.mediaUrl}
                    alt="Story"
                    className="w-full h-full object-cover"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      nextStory();
                    }}
                  />
                )}
                
                {/* Center Play/Pause Overlay - Only show when user manually paused */}
                {!isPlaying && userPaused && (
                  <div 
                    className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-20 cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      togglePlayPause();
                    }}
                  >
                    <div className="bg-black bg-opacity-50 rounded-full p-3 sm:p-4">
                      <Play className="w-8 h-8 sm:w-12 sm:h-12 text-white" />
                    </div>
                  </div>
                )}

                {/* Story Text Overlay */}
                {currentStory.text && (
                  <div 
                    className="absolute text-white font-bold text-sm sm:text-lg px-2 sm:px-4 py-1 sm:py-2 rounded-lg"
                    style={{ 
                      color: currentStory.textColor || '#FFFFFF',
                      top: currentStory.textPosition?.y || '50%',
                      left: currentStory.textPosition?.x || '50%',
                      transform: 'translate(-50%, -50%)'
                    }}
                  >
                    {currentStory.text}
                  </div>
                )}
                

                {/* Story Actions */}
                <div className="absolute bottom-4 sm:bottom-8 left-2 sm:left-4 right-2 sm:right-4 flex justify-between items-end">
                  <div className="flex flex-col gap-1.5 sm:gap-2">
                    {/* Audio Control - Only show for videos */}
                    {currentStory.mediaType === 'video' && (
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleAudio();
                        }}
                        onMouseDown={(e) => {
                          e.stopPropagation();
                        }}
                        className="bg-black bg-opacity-50 text-white p-1.5 sm:p-2 rounded-full hover:bg-opacity-70 transition-colors z-30 cursor-pointer"
                        style={{ 
                          pointerEvents: 'auto',
                          position: 'relative',
                          zIndex: 50
                        }}
                      >
                        {isMuted ? <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" /> : <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />}
                      </button>
                    )}
                    
                    {/* Story Stats */}
                    <div className="text-white text-xs sm:text-sm">
                      {currentStory.views && (
                        <p>{currentStory.views} views</p>
                      )}
                      {currentStory.reactions && currentStory.reactions.length > 0 && (
                        <div className="flex gap-1">
                          {currentStory.reactions.map((reaction, index) => (
                            <span key={index} className="text-sm sm:text-lg">
                              {reaction.emoji} {reaction.count}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Navigation Arrow Buttons */}
                {currentStoryIndex > 0 && (
                  <button
                    onClick={prevStory}
                    className="absolute left-2 sm:left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 sm:p-3 rounded-full hover:bg-opacity-70 transition-colors z-20"
                  >
                    <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
                  </button>
                )}
                
                {currentStoryIndex < stories.length - 1 && (
                  <button
                    onClick={nextStory}
                    className="absolute right-2 sm:right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 sm:p-3 rounded-full hover:bg-opacity-70 transition-colors z-20"
                  >
                    <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
                  </button>
                )}
              </div>
            ) : null}
          </div>

          {/* Add Story Button (for own profile) */}
          {isOwnProfile && stories.length > 0 && (
            <>
              {isPro ? (
                <button
                  onClick={() => setShowUploadModal(true)}
                  className="absolute bottom-4 right-4 sm:bottom-8 sm:right-8 bg-pink-500 hover:bg-pink-600 text-white p-2 sm:p-3 rounded-full shadow-lg transition-colors"
                >
                  <Plus className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              ) : (
                <div className="absolute bottom-4 right-4 sm:bottom-8 sm:right-8">
                  <FeatureLock 
                    featureName="Add Story"
                    description="Upgrade to Pro to share stories"
                    showOverlay={false}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Camera Recording Interface */}
      {showCamera && (
        <div className="fixed inset-0 bg-black z-60 flex items-center justify-center p-0 sm:p-4">
          <div className="relative w-full h-full sm:h-auto sm:max-w-md sm:max-h-[90vh] mx-auto bg-black sm:rounded-lg sm:overflow-hidden">
            {/* Close Button */}
            <button
              onClick={() => setShowCamera(false)}
              className="absolute top-2 right-2 sm:top-4 sm:right-4 z-10 text-white hover:text-gray-300 transition-colors p-1 sm:p-0"
            >
              <X className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>

            {/* Camera Preview */}
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              autoPlay
              muted
            />

            {/* Recording Controls */}
            <div className="absolute bottom-4 sm:bottom-8 left-1/2 transform -translate-x-1/2 flex flex-col items-center gap-3 sm:gap-4">
              {/* Recording Timer */}
              {isRecording && (
                <div className="bg-red-500 text-white px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-bold">
                  {Math.floor(recordingTime)}s
                </div>
              )}

              {/* Record Button */}
              <button
                onClick={isRecording ? stopRecording : startRecording}
                className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full border-3 sm:border-4 border-white flex items-center justify-center transition-all ${
                  isRecording 
                    ? 'bg-red-500 animate-pulse' 
                    : 'bg-white hover:bg-gray-200'
                }`}
              >
                {isRecording ? (
                  <div className="w-5 h-5 sm:w-6 sm:h-6 bg-white rounded-sm"></div>
                ) : (
                  <div className="w-7 h-7 sm:w-8 sm:h-8 bg-red-500 rounded-full"></div>
                )}
              </button>

              {/* Text Editor Button */}
              <button
                onClick={() => setShowTextEditor(true)}
                className="bg-black bg-opacity-50 text-white p-2 sm:p-3 rounded-full hover:bg-opacity-70 transition-colors"
              >
                <Type className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Text Editor Modal */}
      {showTextEditor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-70 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-lg p-4 sm:p-6 w-full max-w-md mx-2 sm:mx-0">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h3 className="text-base sm:text-lg font-semibold">Add Text to Story</h3>
              <button
                onClick={() => setShowTextEditor(false)}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

            <div className="space-y-3 sm:space-y-4">
              <textarea
                value={storyText}
                onChange={(e) => setStoryText(e.target.value)}
                placeholder="Type your message..."
                className="w-full p-2 sm:p-3 text-sm sm:text-base border border-gray-300 rounded-lg resize-none"
                rows={3}
                maxLength={100}
              />

              <div className="flex gap-2 items-center">
                <input
                  type="color"
                  value={textColor}
                  onChange={(e) => setTextColor(e.target.value)}
                  className="w-10 h-10 sm:w-12 sm:h-10 border border-gray-300 rounded cursor-pointer flex-shrink-0"
                />
                <div className="flex-1 text-xs sm:text-sm text-gray-500">
                  Choose text color
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setShowTextEditor(false)}
                  className="flex-1 px-3 sm:px-4 py-1.5 sm:py-2 text-sm sm:text-base border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => setShowTextEditor(false)}
                  className="flex-1 px-3 sm:px-4 py-1.5 sm:py-2 text-sm sm:text-base bg-pink-500 text-white rounded-lg hover:bg-pink-600 transition-colors"
                >
                  Add Text
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Replies Modal */}
      {showReplies && currentStory && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-70 flex items-end justify-center">
          <div className="bg-white rounded-t-lg w-full sm:max-w-md max-h-[80vh] sm:max-h-96">
            <div className="flex items-center justify-between p-3 sm:p-4 border-b">
              <h3 className="text-base sm:text-lg font-semibold">Replies</h3>
              <button
                onClick={() => setShowReplies(false)}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

            <div className="p-3 sm:p-4 space-y-2 sm:space-y-3 max-h-[50vh] sm:max-h-64 overflow-y-auto">
              {currentStory.replies && currentStory.replies.length > 0 ? (
                currentStory.replies.map((reply, index) => (
                  <div key={index} className="flex gap-2 sm:gap-3">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 bg-pink-500 rounded-full flex items-center justify-center text-white text-xs sm:text-sm font-bold flex-shrink-0">
                      {reply.user.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-xs sm:text-sm truncate">{reply.user}</p>
                      <p className="text-gray-600 text-xs sm:text-sm break-words">{reply.message}</p>
                      <p className="text-gray-400 text-[10px] sm:text-xs">{reply.timestamp}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4 text-sm sm:text-base">No replies yet</p>
              )}
            </div>

            <div className="p-3 sm:p-4 border-t">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Send a reply..."
                  className="flex-1 p-2 text-sm sm:text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
                <button
                  onClick={sendReply}
                  disabled={!replyText.trim()}
                  className="bg-pink-500 text-white p-2 rounded-lg hover:bg-pink-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex-shrink-0"
                >
                  <Send className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-[9999] flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-lg p-4 sm:p-6 w-full max-w-md mx-2 sm:mx-0 relative">
            {!isPro && (
              <div className="absolute inset-0 bg-white/95 backdrop-blur-sm z-10 rounded-lg flex items-center justify-center">
                <FeatureLock 
                  featureName="Stories"
                  description="Upgrade to Pro to add stories to your profile"
                  showOverlay={false}
                />
              </div>
            )}
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h3 className="text-base sm:text-lg font-semibold">{t('stories.addStory')}</h3>
              <button
                onClick={() => setShowUploadModal(false)}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

            <div className="space-y-3 sm:space-y-4">
              {/* Photo Upload Option */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 sm:p-6 text-center">
                <Camera className="w-10 h-10 sm:w-12 sm:h-12 text-gray-400 mx-auto mb-3 sm:mb-4" />
                <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">{t('stories.uploadPhotoFromDevice')}</p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                  id="photo-upload"
                  disabled={uploadingVideo}
                />
                <label
                  htmlFor="photo-upload"
                  className={`inline-flex items-center px-4 py-2 rounded-lg cursor-pointer transition-colors ${
                    uploadingVideo
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-pink-500 hover:bg-pink-600 text-white'
                  }`}
                >
                  {uploadingVideo ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      {t('stories.uploading')}
                    </>
                  ) : (
                    <>
                      <Camera className="w-4 h-4 mr-2" />
                      {t('stories.choosePhoto')}
                    </>
                  )}
                </label>
              </div>

              {/* Video File Upload Option */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 sm:p-6 text-center">
                <Upload className="w-10 h-10 sm:w-12 sm:h-12 text-gray-400 mx-auto mb-3 sm:mb-4" />
                <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">{t('stories.uploadVideoFromDevice')}</p>
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleVideoUpload}
                  className="hidden"
                  id="video-upload"
                  disabled={uploadingVideo}
                />
                <label
                  htmlFor="video-upload"
                  className={`inline-flex items-center px-4 py-2 rounded-lg cursor-pointer transition-colors ${
                    uploadingVideo
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-pink-500 hover:bg-pink-600 text-white'
                  }`}
                >
                  {uploadingVideo ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      {t('stories.uploading')}
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      {t('stories.chooseVideo')}
                    </>
                  )}
                </label>
              </div>

              <div className="text-xs sm:text-sm text-gray-500 space-y-1">
                <p>{t('stories.photosDisplayOneMinute')}</p>
                <p>{t('stories.videosMaxThreeMinutes')}</p>
                <p>{t('stories.photosMaxTenMB')}</p>
                <p>{t('stories.supportedFormats')}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Stories;
