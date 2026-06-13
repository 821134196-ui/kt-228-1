import api from './client';

export const analyticsApi = {
  getDashboard: () => api.get('/analytics/dashboard'),
  getTicketSalesTrend: (days = 7) => api.get(`/analytics/ticket-sales-trend?days=${days}`),
  getCoachUtilization: (days = 7) => api.get(`/analytics/coach-utilization?days=${days}`),
  getRevenueBreakdown: () => api.get('/analytics/revenue-breakdown'),
  getSlopeHeatmap: () => api.get('/analytics/slope-heatmap'),
};

export const ticketApi = {
  listProducts: (params: any) => api.get('/tickets/products', { params }),
  createProduct: (data: any) => api.post('/tickets/products', data),
  updateProduct: (id: string, data: any) => api.put(`/tickets/products/${id}`, data),
  redeem: (data: any) => api.post('/tickets/redeem', data),
  listTickets: (params: any) => api.get('/tickets', { params }),
  refund: (id: string, data: any) => api.post(`/tickets/${id}/refund`, data),
};

export const rentalApi = {
  listItems: (params: any) => api.get('/rentals/items', { params }),
  createItem: (data: any) => api.post('/rentals/items', data),
  updateItem: (id: string, data: any) => api.put(`/rentals/items/${id}`, data),
  getInventoryStats: () => api.get('/rentals/items/stats'),
  listOrders: (params: any) => api.get('/rentals/orders', { params }),
  pickup: (id: string) => api.post(`/rentals/orders/${id}/pickup`),
  returnOrder: (id: string, data: any) => api.post(`/rentals/orders/${id}/return`, data),
};

export const slopeApi = {
  list: (params: any) => api.get('/slopes', { params }),
  create: (data: any) => api.post('/slopes', data),
  update: (id: string, data: any) => api.put(`/slopes/${id}`, data),
  updateCondition: (id: string, data: any) => api.patch(`/slopes/${id}/condition`, data),
  open: (id: string) => api.post(`/slopes/${id}/open`),
  close: (id: string, data: any) => api.post(`/slopes/${id}/close`, data),
  setWarning: (id: string, data: any) => api.post(`/slopes/${id}/warning`, data),
  stats: () => api.get('/slopes/stats'),
};

export const memberApi = {
  list: (params: any) => api.get('/members', { params }),
  create: (data: any) => api.post('/members', data),
  update: (id: string, data: any) => api.put(`/members/${id}`, data),
  recharge: (id: string, data: any) => api.post(`/members/${id}/recharge`, data),
  adjustPoints: (id: string, data: any) => api.post(`/members/${id}/points`, data),
};
