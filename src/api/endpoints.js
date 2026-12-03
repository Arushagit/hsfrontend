import { apiClient } from './client';
export { createWebSocket, apiClient } from './client';

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------
export const authApi = {
  login: (phoneOrEmail, password) => apiClient.post('/auth/login/', { phone: phoneOrEmail, password }),
  loginInit: (phoneOrEmail, password) => apiClient.post('/auth/login/init/', { phone: phoneOrEmail, password }),
  loginVerifyOtp: (phoneOrEmail, otp) => apiClient.post('/auth/login/verify-otp/', { phone: phoneOrEmail, otp }),
  registerClient: (data) => apiClient.post('/auth/register/client/', data),
  registerProvider: (formData) =>
    apiClient.post('/auth/register/provider/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  sendOtp: (identifierOrData, purpose = 'login') => {
    if (typeof identifierOrData === 'string') {
      const isEmail = identifierOrData.includes('@');
      return apiClient.post('/auth/otp/send/', {
        [isEmail ? 'email' : 'phone']: identifierOrData.trim(),
        purpose,
      });
    }
    return apiClient.post('/auth/otp/send/', identifierOrData);
  },
  verifyOtp: (identifierOrData, otp, purpose = 'login') => {
    if (typeof identifierOrData === 'string') {
      const isEmail = identifierOrData.includes('@');
      return apiClient.post('/auth/otp/verify/', {
        [isEmail ? 'email' : 'phone']: identifierOrData.trim(),
        otp,
        purpose,
      });
    }
    return apiClient.post('/auth/otp/verify/', identifierOrData);
  },
  sendEmailOtp: (email, purpose = 'login') =>
    apiClient.post('/auth/otp/send/', { email: email.trim().toLowerCase(), purpose }),
  verifyEmailOtp: (email, otp, purpose = 'login') =>
    apiClient.post('/auth/otp/verify/', { email: email.trim().toLowerCase(), otp, purpose }),
  getProfile: () => apiClient.get('/auth/me/'),
  toggleOnline: (payload) => {
    const data = typeof payload === 'boolean' ? { is_online: payload } : payload;
    return apiClient.post('/auth/provider/toggle-online/', data);
  },
};

// ---------------------------------------------------------------------------
// Services
// ---------------------------------------------------------------------------
export const servicesApi = {
  getCategories: () => apiClient.get('/services/categories/'),
  getCategoryDetail: (slugOrId) => apiClient.get(`/services/categories/${slugOrId}/`),
  getSubServices: (params) => apiClient.get('/services/sub-services/', { params }),
  getSubServiceDetail: (slugOrId) => apiClient.get(`/services/sub-services/${slugOrId}/`),
  getFormSchema: (slugOrId) => apiClient.get(`/services/sub-services/${slugOrId}/form-schema/`),
  validateForm: (sub_service_id, answers) =>
    apiClient.post('/services/validate-form/', { sub_service_id, answers }),
  getProviderCategories: () => apiClient.get('/services/provider/categories/'),
  updateProviderCategories: (category_ids, primary_category_id) =>
    apiClient.put('/services/provider/categories/', { category_ids, primary_category_id }),
};

// ---------------------------------------------------------------------------
// Addresses & Geo
// ---------------------------------------------------------------------------
export const addressApi = {
  getAddresses: () => apiClient.get('/addresses/'),
  createAddress: (data) => apiClient.post('/addresses/', data),
  updateAddress: (id, data) => apiClient.put(`/addresses/${id}/`, data),
  deleteAddress: (id) => apiClient.delete(`/addresses/${id}/`),
  placesAutocomplete: (input) => apiClient.get('/maps/places/autocomplete/', { params: { input } }),
  reverseGeocode: (lat, lng) => apiClient.get('/maps/geocode/reverse/', { params: { lat, lng } }),
  directions: (origin_lat, origin_lng, dest_lat, dest_lng) =>
    apiClient.get('/maps/directions/', { params: { origin_lat, origin_lng, dest_lat, dest_lng } }),
};

// ---------------------------------------------------------------------------
// Bookings
// ---------------------------------------------------------------------------
export const bookingsApi = {
  createBooking: (data) => apiClient.post('/bookings/', data),
  getMyBookings: (params) => apiClient.get('/bookings/', { params }),
  getBookingDetail: (id) => apiClient.get(`/bookings/${id}/`),
  cancelBooking: (id, reason) => apiClient.post(`/bookings/${id}/cancel/`, { reason }),

  // Provider actions
  acceptBooking: (id) => apiClient.post(`/bookings/${id}/accept/`),
  departBooking: (id) => apiClient.post(`/bookings/${id}/depart/`),
  arriveBooking: (id) => apiClient.post(`/bookings/${id}/arrive/`),
  verifyOtp: (id, otp) => apiClient.post(`/bookings/${id}/verify-otp/`, { otp }),
  resendOtp: (id) => apiClient.post(`/bookings/${id}/resend-otp/`),
  completeBooking: (id) => apiClient.post(`/bookings/${id}/complete/`),
  advanceFlow: (id) => apiClient.post(`/bookings/${id}/advance-flow/`),
  updateLocation: (id, latitude, longitude) =>
    apiClient.post(`/bookings/${id}/location/`, { latitude, longitude }),
};

// ---------------------------------------------------------------------------
// Payments & Invoicing
// ---------------------------------------------------------------------------
export const paymentsApi = {
  createOrder: (booking_id) => apiClient.post('/payments/create-order/', { booking_id }),
  verifyPayment: (data) => apiClient.post('/payments/verify/', data),
  cashCollect: (booking_id) => apiClient.post('/payments/cash-collect/', { booking_id }),
  getInvoice: (payment_id) => apiClient.get(`/payments/${payment_id}/invoice/`),
  getPayouts: () => apiClient.get('/payments/payouts/'),
};

// ---------------------------------------------------------------------------
// Reviews
// ---------------------------------------------------------------------------
export const reviewsApi = {
  createReview: (data) => apiClient.post('/reviews/', data),
  getReviews: (params) => apiClient.get('/reviews/', { params }),
  getReviewDetail: (id) => apiClient.get(`/reviews/${id}/`),
  replyToReview: (id, reply) => apiClient.post(`/reviews/${id}/reply/`, { reply }),
  getProviderSummary: (providerId) => apiClient.get(`/reviews/provider/${providerId}/summary/`),
};

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------
export const notificationsApi = {
  getNotifications: (params) => apiClient.get('/notifications/', { params }),
  getUnreadCount: () => apiClient.get('/notifications/unread-count/'),
  markRead: (id) => apiClient.post(`/notifications/${id}/read/`),
  markAllRead: () => apiClient.post('/notifications/read-all/'),
  registerDevice: (token, platform = 'web') =>
    apiClient.post('/notifications/devices/', { token, platform }),
};

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------
export const adminApi = {
  getDashboard: () => apiClient.get('/admin/dashboard/'),
  getBookingAnalytics: (days = 14) => apiClient.get('/admin/analytics/bookings/', { params: { days } }),
  getKycProviders: (params) => apiClient.get('/services/admin/kyc/providers/', { params }),
  getKycProviderDetail: (id) => apiClient.get(`/services/admin/kyc/providers/${id}/`),
  approveKyc: (id) => apiClient.post(`/services/admin/kyc/providers/${id}/approve/`),
  rejectKyc: (id, reason) => apiClient.post(`/services/admin/kyc/providers/${id}/reject/`, { reason }),
};
