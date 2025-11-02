import axios from 'axios';

const API_URL = 'http://localhost:8000/auth';

export const forgotPassword = async (email, phone) => {
  return await axios.post(`${API_URL}/forgot-password`, { email, phone });
};

export const verifyOtp = async (email, phone, otp) => {
  return await axios.post(`${API_URL}/verify-otp`, { email, phone, otp });
};

export const resetPassword = async (email, phone, newPassword, confirmPassword) => {
  return await axios.post(`${API_URL}/reset-password`, {
    email,
    phone,
    new_password: newPassword,
    confirm_password: confirmPassword
  });
};
