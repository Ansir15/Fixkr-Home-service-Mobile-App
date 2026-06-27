import { delay } from '../utils/helpers';

// Simulated API client that logs network requests and wraps local services
export const apiClient = {
  get: async (url, headers = {}) => {
    console.log(`[API CLIENT GET] requesting: ${url}`);
    await delay(500);
    // Returns status 200 simulation
    return { status: 200, data: null };
  },

  post: async (url, body = {}, headers = {}) => {
    console.log(`[API CLIENT POST] posting to: ${url}`, body);
    await delay(700);
    return { status: 201, data: null };
  },

  put: async (url, body = {}, headers = {}) => {
    console.log(`[API CLIENT PUT] updating: ${url}`, body);
    await delay(600);
    return { status: 200, data: null };
  },

  delete: async (url, headers = {}) => {
    console.log(`[API CLIENT DELETE] deleting: ${url}`);
    await delay(500);
    return { status: 200, data: null };
  }
};

export default apiClient;
