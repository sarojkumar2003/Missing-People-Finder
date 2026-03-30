// Check if value is empty
export const isRequired = (value) => {
  return value && value.trim() !== "";
};


// Validate email format
export const isValidEmail = (email) => {
  const emailRegex =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  return emailRegex.test(email);
};


// Validate password (minimum 6 characters)
export const isValidPassword = (password) => {
  return password.length >= 6;
};


// Validate name (only letters and spaces)
export const isValidName = (name) => {
  const nameRegex = /^[A-Za-z\s]+$/;

  return nameRegex.test(name);
};


// Validate phone number (10 digits)
export const isValidPhone = (phone) => {
  const phoneRegex = /^[0-9]{10}$/;

  return phoneRegex.test(phone);
};