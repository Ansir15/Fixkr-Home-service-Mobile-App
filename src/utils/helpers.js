/**
 * Formats a number as USD currency.
 * @param {number} amount 
 * @returns {string}
 */
export const formatCurrency = (amount) => {
  return `$${Number(amount).toFixed(2)}`;
};

/**
 * Formats a Date object or string into a clean date string.
 * @param {string|Date} dateVal 
 * @returns {string}
 */
export const formatDate = (dateVal) => {
  if (!dateVal) return '';
  const date = new Date(dateVal);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

/**
 * Formats time from Date object or string.
 * @param {string|Date} dateVal 
 * @returns {string}
 */
export const formatTime = (dateVal) => {
  if (!dateVal) return '';
  const date = new Date(dateVal);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Delays execution of an async function.
 * @param {number} ms 
 * @returns {Promise<void>}
 */
export const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Generates a random alphanumeric ID.
 * @param {number} length 
 * @returns {string}
 */
export const generateId = (length = 8) => {
  return Math.random().toString(36).substring(2, 2 + length).toUpperCase();
};
