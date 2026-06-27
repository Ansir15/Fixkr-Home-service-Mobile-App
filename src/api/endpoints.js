const BASE_URL = 'https://api.servicely.com/v1';

export const Endpoints = {
  auth: {
    login: `${BASE_URL}/auth/login`,
    register: `${BASE_URL}/auth/register`,
    logout: `${BASE_URL}/auth/logout`,
    profile: (userId) => `${BASE_URL}/users/${userId}`,
  },
  services: {
    list: `${BASE_URL}/services`,
    categories: `${BASE_URL}/categories`,
    details: (serviceId) => `${BASE_URL}/services/${serviceId}`,
  },
  providers: {
    list: `${BASE_URL}/providers`,
    details: (providerId) => `${BASE_URL}/providers/${providerId}`,
    stats: (providerId) => `${BASE_URL}/providers/${providerId}/stats`,
  },
  bookings: {
    create: `${BASE_URL}/bookings`,
    list: `${BASE_URL}/bookings`,
    details: (bookingId) => `${BASE_URL}/bookings/${bookingId}`,
    updateStatus: (bookingId) => `${BASE_URL}/bookings/${bookingId}/status`,
    chat: (bookingId) => `${BASE_URL}/bookings/${bookingId}/messages`,
  },
  notifications: {
    list: `${BASE_URL}/notifications`,
    markRead: (notifId) => `${BASE_URL}/notifications/${notifId}/read`,
  }
};

export default Endpoints;
