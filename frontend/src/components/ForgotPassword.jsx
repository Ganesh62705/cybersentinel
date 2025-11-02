import React, { useState } from 'react';
import { Box, TextField, Button, Typography, Paper, Alert } from '@mui/material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    phone: '',
    otp: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      switch(step) {
        case 1:
          await axios.post('http://localhost:8000/auth/forgot-password', {
            email: formData.email,
            phone: formData.phone
          });
          setStep(2);
          break;
        case 2:
          await axios.post('http://localhost:8000/auth/verify-otp', {
            email: formData.email,
            otp: formData.otp
          });
          setStep(3);
          break;
        case 3:
          if (formData.newPassword !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
          }
          await axios.post('http://localhost:8000/auth/reset-password', {
            email: formData.email,
            new_password: formData.newPassword,
            confirm_password: formData.confirmPassword
          });
          navigate('/login', { state: { message: 'Password reset successful' } });
          break;
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 400, mx: 'auto', mt: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h5" gutterBottom>
          Reset Password
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <form onSubmit={handleSubmit}>
          {step === 1 && (
            <>
              <TextField
                fullWidth
                name="email"
                label="Registered Email"
                value={formData.email}
                onChange={handleInputChange}
                margin="normal"
                required
              />
              <TextField
                fullWidth
                name="phone"
                label="Registered Phone"
                value={formData.phone}
                onChange={handleInputChange}
                margin="normal"
                required
              />
            </>
          )}

          {step === 2 && (
            <TextField
              fullWidth
              name="otp"
              label="Enter OTP"
              value={formData.otp}
              onChange={handleInputChange}
              margin="normal"
              required
            />
          )}

          {step === 3 && (
            <>
              <TextField
                fullWidth
                type="password"
                name="newPassword"
                label="New Password"
                value={formData.newPassword}
                onChange={handleInputChange}
                margin="normal"
                required
              />
              <TextField
                fullWidth
                type="password"
                name="confirmPassword"
                label="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                margin="normal"
                required
              />
            </>
          )}

          <Button
            type="submit"
            variant="contained"
            fullWidth
            sx={{ mt: 3 }}
            disabled={loading}
          >
            {loading ? 'Please wait...' : 
             step === 1 ? 'Send OTP' :
             step === 2 ? 'Verify OTP' : 
             'Reset Password'}
          </Button>
        </form>
      </Paper>
    </Box>
  );
};

export default ForgotPassword;
