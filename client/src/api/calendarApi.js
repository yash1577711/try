// @ts-ignore
import apiClient from './apiClient.js';

const calendarApi = {
  // Get calendar events for a date range
  getEvents: (params) => {
    return apiClient.get('/calendar/events', { params });
  },

  // Get calendar events for a specific date
  getEventsForDate: (date) => {
    return apiClient.get(`/calendar/events/date/${date}`);
  },

  // Create a new calendar event
  createEvent: (eventData) => {
    return apiClient.post('/calendar/events', eventData);
  },

  // Update a calendar event
  updateEvent: (eventId, eventData) => {
    return apiClient.put(`/calendar/events/${eventId}`, eventData);
  },

  // Delete a calendar event
  deleteEvent: (eventId) => {
    return apiClient.delete(`/calendar/events/${eventId}`);
  },

  // Check availability for a time slot
  checkAvailability: (startTime, endTime, excludeEventId = null) => {
    return apiClient.post('/calendar/check-availability', {
      startTime,
      endTime,
      excludeEventId
    });
  }
};

export default calendarApi;
