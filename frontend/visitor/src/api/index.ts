import api from './client';

export const ticketApi = {
  listProducts: (params: any) => api.get('/tickets/products', { params }),
  getProduct: (id: string) => api.get(`/tickets/products/${id}`),
  getQuota: (productId: string, date: string) => api.get(`/tickets/products/${productId}/quota/${date}`),
  purchase: (data: any) => api.post('/tickets/purchase', data),
  confirmPayment: (orderNo: string) => api.post(`/tickets/confirm/${orderNo}`),
  listMyTickets: (params: any) => api.get('/tickets', { params }),
  getTicket: (id: string) => api.get(`/tickets/${id}`),
};

export const slopeApi = {
  list: (params: any) => api.get('/slopes', { params }),
  get: (id: string) => api.get(`/slopes/${id}`),
  stats: () => api.get('/slopes/stats'),
};

export const coachApi = {
  list: (params: any) => api.get('/coaches', { params }),
  get: (id: string) => api.get(`/coaches/${id}`),
  getSchedule: (coachId: string, params: any) => api.get(`/coaches/${coachId}/schedule`, { params }),
  getAvailableSlots: (coachId: string, date: string) => api.get(`/coaches/${coachId}/available/${date}`),
  createBooking: (data: any) => api.post('/coaches/bookings', data),
  listMyBookings: (params: any) => api.get('/coaches/bookings', { params }),
  cancelBooking: (id: string, data: any) => api.post(`/coaches/bookings/${id}/cancel`, data),
  addFeedback: (id: string, data: any) => api.post(`/coaches/bookings/${id}/feedback`, data),
};

export const rentalApi = {
  listItems: (params: any) => api.get('/rentals/items', { params }),
  getInventoryStats: () => api.get('/rentals/items/stats'),
  getSizeAvailability: (category: string) => api.get(`/rentals/items/sizes/${category}`),
  createOrder: (data: any) => api.post('/rentals/orders', data),
  listMyOrders: (params: any) => api.get('/rentals/orders', { params }),
  getOrder: (id: string) => api.get(`/rentals/orders/${id}`),
};

export const memberApi = {
  getProfile: () => api.get('/members/me'),
  acknowledgeSafety: () => api.post('/members/me/safety', {}),
  getLevelConfig: () => api.get('/members/levels'),
  getPointsLogs: (id: string, params: any) => api.get(`/members/${id}/points-logs`, { params }),
};

export const safetyApi = {
  getNotice: () => api.get('/safety/notice'),
  acknowledge: (data: any) => api.post('/safety/acknowledge', data),
};

export const analyticsApi = {
  getSlopeHeatmap: () => api.get('/analytics/slope-heatmap'),
};
