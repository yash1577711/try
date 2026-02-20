import apiClient from './apiClient';

// This file handles all API calls related to the professional dashboard.
const dashboardApi = {
    /**
     * Fetches summary statistics for the dashboard.
     * Expected backend response:
     * {
     *   "data": {
     *     "revenue": 2890,
     *     "bookings": 4,
     *     "rating": 4.8,
     *     "activeClients": 12,
     *     "repeatClients": 8,
     *     "noShows": 2
     *   }
     * }
     */
    getDashboardSummary: () => apiClient.get('/dashboard/summary'),

    /**
     * Fetches the list of appointments scheduled for today.
     * Expected backend response:
     * {
     *   "data": {
     *     "appointments": [
     *       { "id": "1", "time": "2:00 PM", "serviceName": "Hair Cut", "clientName": "Sarah M.", "price": 65 },
     *       { "id": "2", "time": "4:00 PM", "serviceName": "Hair Color", "clientName": "Jennifer R.", "price": 120 },
     *       { "id": "3", "time": "6:00 PM", "serviceName": "Highlights", "clientName": "Anna K.", "price": 85 }
     *     ]
     *   }
     * }
     */
    getTodaysAppointments: () => apiClient.get('/dashboard/todays-appointments'),

    /**
     * Fetches weekly earnings data for charts.
     * Expected backend response:
     * {
     *   "data": [
     *     { "name": "Mon", "earnings": 150 },
     *     { "name": "Tue", "earnings": 200 },
     *     { "name": "Wed", "earnings": 0 },
     *     { "name": "Thu", "earnings": 300 },
     *     { "name": "Fri", "earnings": 250 },
     *     { "name": "Sat", "earnings": 400 },
     *     { "name": "Sun", "earnings": 100 }
     *   ]
     * }
     */
    getWeeklyEarnings: () => apiClient.get('/dashboard/weekly-earnings'),
};

export default dashboardApi;