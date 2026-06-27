/**
 * Validates an email address.
 * @param {string} email 
 * @returns {boolean}
 */
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validates a password (must be at least 6 characters).
 * @param {string} password 
 * @returns {boolean}
 */
export const validatePassword = (password) => {
  return password && password.length >= 6;
};

/**
 * Validates a phone number (must be 10-15 digits).
 * @param {string} phone 
 * @returns {boolean}
 */
export const validatePhone = (phone) => {
  const phoneRegex = /^\+?[0-9]{10,15}$/;
  return phoneRegex.test(phone.replace(/[\s-()]/g, ''));
};

/**
 * Validates a name (must not be empty, at least 2 characters).
 * @param {string} name 
 * @returns {boolean}
 */
export const validateName = (name) => {
  return name && name.trim().length >= 2;
};
