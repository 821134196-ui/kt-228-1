import api from './client';

export const coachApi = {
  getProfile: () => api.get('/coaches/me'),
  listBookings: (params: any) => api.get('/coaches/bookings', { params }),
  confirmBooking: (id: string) => api.post(`/coaches/bookings/${id}/confirm`),
  completeBooking: (id: string) => api.post(`/coaches/bookings/${id}/complete`),
  getSchedule: (coachId: string, params: any) => api.get(`/coaches/${coachId}/schedule`, { params }),
  createSchedule: (data: any) => api.post('/coaches/schedule', data),
};
