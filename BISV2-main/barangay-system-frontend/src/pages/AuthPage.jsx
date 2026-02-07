// src/pages/AuthPage.jsx
import React, { useState } from 'react';
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Tabs,
  Tab,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import api from '../api';

const isStrongPassword = (pw = '') => /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(pw);

const passwordStrengthLabel = (pw = '') => {
  if (!pw) return { label: 'Password required', color: 'text.secondary' };
  if (!isStrongPassword(pw)) return { label: 'Weak: add upper, lower, number, symbol (min 8)', color: 'error.main' };
  return { label: 'Strong password', color: 'success.main' };
};

const AuthPage = ({ onLogin }) => {
  const [tab, setTab] = useState(0); // 0 = Login, 1 = Register

  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [registerForm, setRegisterForm] = useState({
    username: '',
    email: '',
    password: '',
    full_name: '',
    role: 'Staff',
  });

  const [loadingLogin, setLoadingLogin] = useState(false);
  const [loadingRegister, setLoadingRegister] = useState(false);
  const [errorLogin, setErrorLogin] = useState('');
  const [errorRegister, setErrorRegister] = useState('');
  const [successRegister, setSuccessRegister] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState('request'); // request | reset
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [resetPassword, setResetPassword] = useState('');
  const [resetConfirm, setResetConfirm] = useState('');
  const [forgotMessage, setForgotMessage] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleTabChange = (e, newValue) => {
    setTab(newValue);
    setErrorLogin('');
    setErrorRegister('');
    setSuccessRegister('');
  };

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleRegisterChange = (e) => {
    const { name, value } = e.target;
    setRegisterForm((prev) => ({ ...prev, [name]: value }));
  };

  const normalizeError = (err, fallback) => {
    const msgFromServer = err?.response?.data?.message;
    if (msgFromServer) return msgFromServer;

    const raw = err?.response?.data;
    if (typeof raw === 'string' && raw.includes('Cannot POST')) {
      return 'API route not found. Check that server.js has /api/auth/... routes and is running on port 5000.';
    }

    return fallback;
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorLogin('');
    try {
      setLoadingLogin(true);
      const res = await api.post('/auth/login', loginForm);
      onLogin({ token: res.data.token, user: res.data.user });
    } catch (err) {
      console.error('Login error:', err);
      setErrorLogin(normalizeError(err, 'Login failed'));
    } finally {
      setLoadingLogin(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorRegister('');
    setSuccessRegister('');

    if (!isStrongPassword(registerForm.password)) {
      setErrorRegister('Password must be at least 8 chars and include upper, lower, number, and symbol.');
      return;
    }

    try {
      setLoadingRegister(true);
      await api.post('/auth/register', registerForm);
      setSuccessRegister('User registered successfully. You can now log in.');
      setTab(0);
      setLoginForm({
        username: registerForm.username,
        password: '',
      });
      setRegisterForm({
        username: '',
        email: '',
        password: '',
        full_name: '',
        role: 'Staff',
      });
    } catch (err) {
      console.error('Register error:', err);
      setErrorRegister(normalizeError(err, 'Registration failed'));
    } finally {
      setLoadingRegister(false);
    }
  };

  const handleForgotClose = () => {
    setForgotOpen(false);
    setForgotStep('request');
    setForgotEmail('');
    setResetToken('');
    setResetPassword('');
    setResetConfirm('');
    setForgotMessage('');
    setForgotError('');
    setForgotLoading(false);
  };

  const handleForgotRequest = async () => {
    if (!forgotEmail) {
      setForgotError('Email is required.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(forgotEmail)) {
      setForgotError('Invalid email format.');
      return;
    }
    setForgotError('');
    setForgotMessage('');
    setForgotLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email: forgotEmail });
      setForgotMessage(res.data?.message || 'If the account exists, a reset link was sent to the email.');
      if (res.data?.token) {
        setResetToken(res.data.token);
        setForgotStep('reset');
      }
    } catch (err) {
      console.error('Forgot password error:', err);
      setForgotError(normalizeError(err, 'Error sending reset link'));
    } finally {
      setForgotLoading(false);
    }
  };

  const handleResetSubmit = async () => {
    setForgotError('');
    setForgotMessage('');
    if (!resetToken || !resetPassword || !resetConfirm) {
      setForgotError('Token, new password, and confirmation are required.');
      return;
    }
    if (resetPassword !== resetConfirm) {
      setForgotError('Passwords do not match.');
      return;
    }
    if (!isStrongPassword(resetPassword)) {
      setForgotError('Password must be at least 8 chars and include upper, lower, number, and symbol.');
      return;
    }

    setForgotLoading(true);
    try {
      const res = await api.post('/auth/reset-password', {
        token: resetToken,
        new_password: resetPassword,
      });
      setForgotMessage(res.data?.message || 'Password has been reset. You can now sign in.');
    } catch (err) {
      console.error('Reset password error:', err);
      setForgotError(normalizeError(err, 'Error resetting password'));
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundImage: 'url("/cityhall.jpg")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 3,
        position: 'relative',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.45)',
          zIndex: 1,
        },
      }}
    >
      <Paper
        elevation={24}
        sx={{
          maxWidth: 950,
          width: '100%',
          borderRadius: 5,
          overflow: 'hidden',
          display: 'flex',
          minHeight: 600,
          position: 'relative',
          zIndex: 2,
          boxShadow: '0 25px 80px rgba(0, 0, 0, 0.5)',
        }}
      >
        {/* Left Panel - Branding */}
        <Box
          sx={{
            flex: '0 0 45%',
            background: 'linear-gradient(135deg, #0052CC 0%, #0066FF 100%)',
            color: 'white',
            padding: 6,
            display: { xs: 'none', md: 'flex' },
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundImage: 'url("/cityhall.jpg")',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: 0.12,
            },
            '&::after': {
              content: '""',
              position: 'absolute',
              top: '-50%',
              right: '-50%',
              width: '200%',
              height: '200%',
              background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)',
            },
          }}
        >
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Box
              component="img"
              src="/brgy-logo.png"
              alt="Barangay Logo"
              sx={{
                width: 140,
                height: 140,
                mb: 3,
                objectFit: 'contain',
                filter: 'drop-shadow(0 8px 24px rgba(0,0,0,0.3))',
              }}
            />
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 2, letterSpacing: 1 }}>
              BARANGAY
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 300, mb: 5, opacity: 0.95 }}>
              Management System
            </Typography>
            <Box sx={{ height: 3, width: 100, bgcolor: 'white', mx: 'auto', mb: 5, opacity: 0.8, borderRadius: 2 }} />
            <Typography variant="body1" sx={{ opacity: 0.9, lineHeight: 1.9, maxWidth: 300, px: 2 }}>
              Streamline your community governance with our comprehensive digital platform for efficient barangay operations
            </Typography>
          </Box>
        </Box>

        {/* Right Panel - Forms */}
        <Box sx={{ flex: { xs: '1', md: '0 0 55%' }, padding: { xs: 4, sm: 5, md: 6 }, display: 'flex', flexDirection: 'column', bgcolor: 'white' }}>
          <Box sx={{ mb: 1 }}>
            <Typography variant="h5" sx={{ fontWeight: 700, color: '#0052CC', mb: 0.5 }}>
              {tab === 0 ? 'Welcome Back!' : 'Create Account'}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {tab === 0 ? 'Please sign in to continue' : 'Join our barangay system'}
            </Typography>
          </Box>

          {/* Tabs */}
          <Tabs
            value={tab}
            onChange={handleTabChange}
            sx={{
              mb: 3,
              mt: 2,
              borderBottom: 2,
              borderColor: 'divider',
              '& .MuiTab-root': {
                fontWeight: 600,
                fontSize: '1rem',
                textTransform: 'none',
                minWidth: 120,
                px: 3,
                color: 'text.secondary',
              },
              '& .Mui-selected': {
                color: '#0052CC',
              },
              '& .MuiTabs-indicator': {
                height: 3,
                borderRadius: '3px 3px 0 0',
                backgroundColor: '#0052CC',
              },
            }}
          >
            <Tab label="Sign In" />
            <Tab label="Sign Up" />
          </Tabs>

          {tab === 0 && (
            <Box component="form" onSubmit={handleLoginSubmit} sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <TextField
                fullWidth
                label="Username"
                name="username"
                value={loginForm.username}
                onChange={handleLoginChange}
                required
                margin="normal"
                autoFocus
                sx={{
                  mb: 2.5,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '&:hover fieldset': {
                      borderColor: '#0052CC',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#0052CC',
                      borderWidth: 2,
                    },
                  },
                }}
              />
              <TextField
                fullWidth
                label="Password"
                type="password"
                name="password"
                value={loginForm.password}
                onChange={handleLoginChange}
                required
                margin="normal"
                sx={{
                  mb: 1.5,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '&:hover fieldset': {
                      borderColor: '#0052CC',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#0052CC',
                      borderWidth: 2,
                    },
                  },
                }}
              />

              <Box sx={{ textAlign: 'right', mb: 3 }}>
                <Typography
                  variant="body2"
                  sx={{ 
                    color: '#0052CC', 
                    cursor: 'pointer', 
                    fontWeight: 500,
                    '&:hover': { textDecoration: 'underline' } 
                  }}
                  onClick={() => setForgotOpen(true)}
                >
                  Forgot password?
                </Typography>
              </Box>

              {errorLogin && (
                <Typography color="error" sx={{ mb: 2, fontSize: '0.9rem', p: 1.5, bgcolor: '#FFEBEE', borderRadius: 1, borderLeft: '4px solid #f44336' }}>
                  {errorLogin}
                </Typography>
              )}

              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={loadingLogin}
                sx={{
                  mt: 'auto',
                  py: 2,
                  borderRadius: 2.5,
                  textTransform: 'none',
                  fontSize: '1.05rem',
                  fontWeight: 600,
                  background: 'linear-gradient(135deg, #0052CC 0%, #0066FF 100%)',
                  boxShadow: '0 6px 20px rgba(0, 82, 204, 0.35)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #003D99 0%, #0052CC 100%)',
                    boxShadow: '0 10px 30px rgba(0, 82, 204, 0.45)',
                    transform: 'translateY(-2px)',
                  },
                  '&:active': {
                    transform: 'translateY(0)',
                  },
                }}
              >
                {loadingLogin ? 'Signing in...' : 'Sign In'}
              </Button>
            </Box>
          )}

          {tab === 1 && (
            <Box component="form" onSubmit={handleRegisterSubmit} sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <TextField
                fullWidth
                label="Full Name"
                name="full_name"
                value={registerForm.full_name}
                onChange={handleRegisterChange}
                required
                margin="normal"
                autoFocus
                sx={{
                  mb: 2,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '&:hover fieldset': {
                      borderColor: '#0052CC',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#0052CC',
                      borderWidth: 2,
                    },
                  },
                }}
              />
              <TextField
                fullWidth
                label="Email"
                type="email"
                name="email"
                value={registerForm.email}
                onChange={handleRegisterChange}
                required
                margin="normal"
                sx={{
                  mb: 2,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '&:hover fieldset': {
                      borderColor: '#0052CC',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#0052CC',
                      borderWidth: 2,
                    },
                  },
                }}
              />
              <TextField
                fullWidth
                label="Username"
                name="username"
                value={registerForm.username}
                onChange={handleRegisterChange}
                required
                margin="normal"
                sx={{
                  mb: 2,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '&:hover fieldset': {
                      borderColor: '#0052CC',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#0052CC',
                      borderWidth: 2,
                    },
                  },
                }}
              />
              <TextField
                fullWidth
                label="Password"
                type="password"
                name="password"
                value={registerForm.password}
                onChange={handleRegisterChange}
                required
                margin="normal"
                sx={{
                  mb: 1,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '&:hover fieldset': {
                      borderColor: '#0052CC',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#0052CC',
                      borderWidth: 2,
                    },
                  },
                }}
                helperText={passwordStrengthLabel(registerForm.password).label}
                FormHelperTextProps={{ sx: { color: passwordStrengthLabel(registerForm.password).color } }}
              />
              <TextField
                fullWidth
                select
                label="Role"
                name="role"
                value={registerForm.role}
                onChange={handleRegisterChange}
                required
                margin="normal"
                sx={{
                  mb: 2,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '&:hover fieldset': {
                      borderColor: '#0052CC',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#0052CC',
                      borderWidth: 2,
                    },
                  },
                }}
              >
                <MenuItem value="Admin">Admin</MenuItem>
                <MenuItem value="Staff">Staff</MenuItem>
              </TextField>

              {successRegister && (
                <Typography color="success.main" sx={{ mb: 2, fontSize: '0.9rem', p: 1.5, bgcolor: '#E8F5E9', borderRadius: 1, borderLeft: '4px solid #4caf50' }}>
                  {successRegister}
                </Typography>
              )}
              {errorRegister && (
                <Typography color="error" sx={{ mb: 2, fontSize: '0.9rem', p: 1.5, bgcolor: '#FFEBEE', borderRadius: 1, borderLeft: '4px solid #f44336' }}>
                  {errorRegister}
                </Typography>
              )}

              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={loadingRegister}
                sx={{
                  mt: 'auto',
                  py: 2,
                  borderRadius: 2.5,
                  textTransform: 'none',
                  fontSize: '1.05rem',
                  fontWeight: 600,
                  background: 'linear-gradient(135deg, #0052CC 0%, #0066FF 100%)',
                  boxShadow: '0 6px 20px rgba(0, 82, 204, 0.35)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #003D99 0%, #0052CC 100%)',
                    boxShadow: '0 10px 30px rgba(0, 82, 204, 0.45)',
                    transform: 'translateY(-2px)',
                  },
                  '&:active': {
                    transform: 'translateY(0)',
                  },
                }}
              >
                {loadingRegister ? 'Creating account...' : 'Create Account'}
              </Button>
            </Box>
          )}
        </Box>
      </Paper>

      <Dialog open={forgotOpen} onClose={handleForgotClose} fullWidth maxWidth="sm">
        <DialogTitle>{forgotStep === 'request' ? 'Forgot Password' : 'Reset Password'}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
          {forgotStep === 'request' ? (
            <>
              <Typography variant="body2" color="text.secondary">
                Enter your email address. If an account exists, a reset link will be sent to your email.
              </Typography>
              <TextField
                label="Email"
                type="email"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                fullWidth
                autoFocus
              />
            </>
          ) : (
            <>
              <Typography variant="body2" color="text.secondary">
                Enter your new password.
              </Typography>
              <TextField
                label="Reset Token"
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                fullWidth
                disabled
              />
              <TextField
                label="New Password"
                type="password"
                value={resetPassword}
                onChange={(e) => setResetPassword(e.target.value)}
                helperText={passwordStrengthLabel(resetPassword).label}
                FormHelperTextProps={{ sx: { color: passwordStrengthLabel(resetPassword).color } }}
                fullWidth
              />
              <TextField
                label="Confirm Password"
                type="password"
                value={resetConfirm}
                onChange={(e) => setResetConfirm(e.target.value)}
                fullWidth
              />
            </>
          )}

          {forgotMessage && (
            <Typography color="success.main" sx={{ fontSize: '0.9rem' }}>
              {forgotMessage}
            </Typography>
          )}
          {forgotError && (
            <Typography color="error" sx={{ fontSize: '0.9rem' }}>
              {forgotError}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleForgotClose}>Close</Button>
          {forgotStep === 'request' ? (
            <Button onClick={handleForgotRequest} disabled={forgotLoading || !forgotEmail}>
              {forgotLoading ? 'Sending...' : 'Send Reset Link'}
            </Button>
          ) : (
            <Button onClick={handleResetSubmit} disabled={forgotLoading || !resetToken}>
              {forgotLoading ? 'Resetting...' : 'Reset Password'}
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Footer */}
      <Typography
        variant="body2"
        sx={{
          position: 'absolute',
          bottom: 30,
          left: '50%',
          transform: 'translateX(-50%)',
          color: 'white',
          textShadow: '0 2px 8px rgba(0,0,0,0.7)',
          fontWeight: 500,
          zIndex: 2,
        }}
      >
        © 2026 Barangay Management System • All rights reserved
      </Typography>
    </Box>
  );
};

export default AuthPage;
