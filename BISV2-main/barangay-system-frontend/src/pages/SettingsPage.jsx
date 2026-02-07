// src/pages/SettingsPage.jsx
import React, { useState, useEffect } from 'react';
import {
  Paper,
  Typography,
  Grid,
  Box,
  TextField,
  Button,
  Card,
  CardContent,
  Divider,
  Alert,
  Switch,
  FormControlLabel,
  Tab,
  Tabs,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import SettingsIcon from '@mui/icons-material/Settings';
import SecurityIcon from '@mui/icons-material/Security';
import InfoIcon from '@mui/icons-material/Info';
import api from '../api';

const SettingsPage = () => {
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  
  // Align with backend fields from /api/barangay-profile
  const [barangayInfo, setBarangayInfo] = useState({
    barangay_name: '',
    municipality: '',
    province: '',
    place_issued: '',
  });

  const [systemSettings, setSystemSettings] = useState({
    maintenanceMode: false,
    autoBackup: true,
    emailNotifications: true,
    smsNotifications: false,
  });

  // Load and persist System Settings from server
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const res = await api.get('/system-settings');
        if (res.data) {
          setSystemSettings({
            maintenanceMode: res.data.maintenance_mode || false,
            autoBackup: res.data.auto_backup || false,
            emailNotifications: res.data.email_notifications || false,
            smsNotifications: res.data.sms_notifications || false,
          });
        }
      } catch (err) {
        console.error('Error loading system settings', err);
        // Fall back to localStorage if server fails
        try {
          const saved = localStorage.getItem('systemSettings');
          if (saved) {
            const parsed = JSON.parse(saved);
            setSystemSettings((prev) => ({ ...prev, ...parsed }));
          }
        } catch (e) {
          console.warn('Failed to load system settings from localStorage:', e);
        }
      }
    };
    loadSettings();
  }, []);

  const handleBarangayInfoChange = (e) => {
    const { name, value } = e.target;
    setBarangayInfo((prev) => ({ ...prev, [name]: value }));
  };

  const handleSystemSettingChange = (name) => (e) => {
    setSystemSettings(prev => ({ ...prev, [name]: e.target.checked }));
  };

  // Load barangay profile on mount
  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        const res = await api.get('/barangay-profile');
        if (res.data) {
          setBarangayInfo({
            barangay_name: res.data.barangay_name || '',
            municipality: res.data.municipality || '',
            province: res.data.province || '',
            place_issued: res.data.place_issued || '',
          });
        }
      } catch (err) {
        console.error('Error loading barangay profile', err);
        setError('Failed to load barangay profile');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleSaveBarangayInfo = async () => {
    try {
      setLoading(true);
      setError('');
      await api.put('/barangay-profile', barangayInfo);
      setSuccess('Barangay information updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error saving barangay profile', err);
      setError(err.response?.data?.message || 'Failed to update barangay information');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSystemSettings = async () => {
    try {
      setLoading(true);
      setError('');
      // Save to server
      await api.put('/system-settings', {
        maintenance_mode: systemSettings.maintenanceMode,
        auto_backup: systemSettings.autoBackup,
        email_notifications: systemSettings.emailNotifications,
        sms_notifications: systemSettings.smsNotifications,
      });
      // Also persist locally as backup
      localStorage.setItem('systemSettings', JSON.stringify(systemSettings));
      setSuccess('System settings updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error saving system settings', err);
      setError(err.response?.data?.message || 'Failed to update system settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <Box
          component="img"
          src="/brgy-logo.png"
          alt="Barangay Logo"
          sx={{
            width: 50,
            height: 50,
            objectFit: 'contain',
          }}
        />
        <Typography variant="h4" sx={{ fontWeight: 700, color: '#0052CC' }}>
          System Settings
        </Typography>
      </Box>

      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={tabValue}
          onChange={(e, newValue) => setTabValue(newValue)}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab icon={<InfoIcon />} label="Barangay Info" iconPosition="start" />
          <Tab icon={<SettingsIcon />} label="System Settings" iconPosition="start" />
          <Tab icon={<SecurityIcon />} label="Security" iconPosition="start" />
        </Tabs>
      </Paper>

      {/* Barangay Information Tab */}
      {tabValue === 0 && (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <InfoIcon color="primary" />
                  Barangay Information
                </Typography>
                <Divider sx={{ mb: 3 }} />
                
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      label="Barangay Name"
                      name="barangay_name"
                      value={barangayInfo.barangay_name}
                      onChange={handleBarangayInfoChange}
                      variant="outlined"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Municipality"
                      name="municipality"
                      value={barangayInfo.municipality}
                      onChange={handleBarangayInfoChange}
                      variant="outlined"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Province"
                      name="province"
                      value={barangayInfo.province}
                      onChange={handleBarangayInfoChange}
                      variant="outlined"
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      label="Place of Issue (Certificates)"
                      name="place_issued"
                      value={barangayInfo.place_issued}
                      onChange={handleBarangayInfoChange}
                      variant="outlined"
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <Button
                      variant="contained"
                      startIcon={<SaveIcon />}
                      onClick={handleSaveBarangayInfo}
                      disabled={loading}
                      sx={{ mt: 2 }}
                    >
                      Save Changes
                    </Button>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <Card sx={{ bgcolor: '#f5f8fc' }}>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  📋 Quick Info
                </Typography>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    System Version
                  </Typography>
                  <Typography variant="h6">v2.0.0</Typography>
                </Box>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Database Status
                  </Typography>
                  <Typography variant="h6" sx={{ color: '#4CAF50' }}>
                    ✓ Connected
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Last Backup
                  </Typography>
                  <Typography variant="h6">
                    {new Date().toLocaleDateString()}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* System Settings Tab */}
      {tabValue === 1 && (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <SettingsIcon color="primary" />
                  System Configuration
                </Typography>
                <Divider sx={{ mb: 3 }} />
                
                <Box sx={{ mb: 3 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={systemSettings.maintenanceMode}
                        onChange={handleSystemSettingChange('maintenanceMode')}
                        color="warning"
                      />
                    }
                    label={
                      <Box>
                        <Typography variant="body1" fontWeight={600}>
                          Maintenance Mode
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Enable to prevent users from accessing the system
                        </Typography>
                      </Box>
                    }
                  />
                </Box>

                <Box sx={{ mb: 3 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={systemSettings.autoBackup}
                        onChange={handleSystemSettingChange('autoBackup')}
                        color="primary"
                      />
                    }
                    label={
                      <Box>
                        <Typography variant="body1" fontWeight={600}>
                          Automatic Backup
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Automatically backup database daily at midnight
                        </Typography>
                      </Box>
                    }
                  />
                </Box>

                <Box sx={{ mb: 3 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={systemSettings.emailNotifications}
                        onChange={handleSystemSettingChange('emailNotifications')}
                        color="primary"
                      />
                    }
                    label={
                      <Box>
                        <Typography variant="body1" fontWeight={600}>
                          Email Notifications
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Send email alerts for important events
                        </Typography>
                      </Box>
                    }
                  />
                </Box>

                <Box sx={{ mb: 3 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={systemSettings.smsNotifications}
                        onChange={handleSystemSettingChange('smsNotifications')}
                        color="primary"
                      />
                    }
                    label={
                      <Box>
                        <Typography variant="body1" fontWeight={600}>
                          SMS Notifications
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Send SMS alerts for critical updates
                        </Typography>
                      </Box>
                    }
                  />
                </Box>

                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={handleSaveSystemSettings}
                  disabled={loading}
                >
                  Save Settings
                </Button>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Security Tab */}
      {tabValue === 2 && (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <SecurityIcon color="primary" />
                  Security Settings
                </Typography>
                <Divider sx={{ mb: 3 }} />
                
                <Alert severity="info" sx={{ mb: 3 }}>
                  Security features help protect your system from unauthorized access.
                </Alert>

                <Typography variant="body1" sx={{ mb: 2 }}>
                  Change Password
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      label="Current Password"
                      type="password"
                      variant="outlined"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="New Password"
                      type="password"
                      variant="outlined"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Confirm New Password"
                      type="password"
                      variant="outlined"
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <Button variant="contained" startIcon={<SaveIcon />}>
                      Update Password
                    </Button>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default SettingsPage;
