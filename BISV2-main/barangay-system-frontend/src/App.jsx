// src/App.jsx
import React, { useEffect, useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Container,
  Box,
  CssBaseline,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import DashboardIcon from '@mui/icons-material/Dashboard';
import GroupsIcon from '@mui/icons-material/Groups';
import PeopleIcon from '@mui/icons-material/People';
import HomeIcon from '@mui/icons-material/Home';
import ReportIcon from '@mui/icons-material/Report';
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivism';
import LogoutIcon from '@mui/icons-material/Logout';
import DescriptionIcon from '@mui/icons-material/Description';
import SettingsIcon from '@mui/icons-material/Settings';
import DashboardPage from './pages/DashboardPage.jsx';
import CertificatesPage from './pages/CertificatesPage';
import ResidentsPage from './pages/ResidentsPage.jsx';
import HouseholdsPage from './pages/HouseholdsPage.jsx';
import IncidentsPage from './pages/IncidentsPage.jsx';
import ServicesPage from './pages/ServicesPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import AuthPage from './pages/AuthPage.jsx';
import { setAuthToken } from './api.js';
import OfficialsPage from './pages/OfficialsPage.jsx';

const App = () => {
  const [page, setPage] = useState(() => localStorage.getItem('currentPage') || 'dashboard');
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // Auto-close sidebar on mobile
  useEffect(() => {
    if (isMobile) {
      setSidebarOpen(false);
    } else {
      setSidebarOpen(true);
    }
  }, [isMobile]);

  // Save current page to localStorage
  useEffect(() => {
    localStorage.setItem('currentPage', page);
  }, [page]);

  useEffect(() => {
    setAuthToken(token);
  }, [token]);

  const handleLogin = ({ token, user }) => {
    setToken(token);
    setUser(user);
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setToken('');
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setAuthToken(null);
  };

const renderPage = () => {
  switch (page) {
    case 'dashboard':
      return <DashboardPage />;
    case 'residents':
      return <ResidentsPage />;
    case 'households':
      return <HouseholdsPage />;
    case 'incidents':
      return <IncidentsPage />;
    case 'services':
      return <ServicesPage />;
    case 'certificates':
      return <CertificatesPage />;
    case 'officials':
      return <OfficialsPage />;
    case 'settings':
      return <SettingsPage />;
    default:
      return <DashboardPage />;
  }
};

  const handlePageChange = (newPage) => {
    setPage(newPage);
    if (isMobile) {
      setSidebarOpen(false);
    }
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
    { id: 'residents', label: 'Residents', icon: <PeopleIcon /> },
    { id: 'households', label: 'Households', icon: <HomeIcon /> },
    { id: 'incidents', label: 'Incidents', icon: <ReportIcon /> },
    { id: 'services', label: 'Services', icon: <VolunteerActivismIcon /> },
    { id: 'certificates', label: 'Certificates', icon: <DescriptionIcon /> },
    { id: 'officials', label: 'Officials', icon: <GroupsIcon /> },
    { id: 'settings', label: 'Settings', icon: <SettingsIcon /> },
  ];


  // If not logged in, show AuthPage
  if (!token || !user) {
    return <AuthPage onLogin={handleLogin} />;
  }

  const drawerWidth = 260;

  return (
    <>
      <CssBaseline />
      <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f5f8fc' }}>
        {/* Sidebar Drawer */}
        <Drawer
          variant={isMobile ? 'temporary' : 'persistent'}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          sx={{
            width: sidebarOpen ? drawerWidth : 0,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              boxSizing: 'border-box',
              bgcolor: '#ffffff',
              boxShadow: '0 4px 12px rgba(0, 82, 204, 0.1)',
              transition: 'all 0.3s ease',
              borderRight: '2px solid #0052CC',
            },
          }}
        >
          {/* Sidebar Header */}
          <Box
            sx={{
              p: 2,
              background: 'linear-gradient(135deg, #0052CC 0%, #004099 100%)',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              minHeight: 70,
              boxShadow: '0 4px 12px rgba(0, 82, 204, 0.2)',
            }}
          >
            <Box
              component="img"
              src="/brgy-logo.png"
              alt="Barangay Logo"
              sx={{
                width: 50,
                height: 50,
                objectFit: 'contain',
                filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))',
              }}
            />
            <Box>
              <Typography variant="body1" sx={{ fontWeight: 800, lineHeight: 1, fontSize: '0.95rem' }}>
                BARANGAY 346
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.9, fontWeight: 500, fontSize: '0.7rem', letterSpacing: '0.3px' }}>
                Sta. Cruz Manila, District 1
              </Typography>
            </Box>
          </Box>

          {/* User Profile Card */}
          <Box
            sx={{
              m: 1.5,
              p: 1.5,
              bgcolor: 'linear-gradient(135deg, #f0f7ff 0%, #e3f2fd 100%)',
              borderRadius: '10px',
              border: '1px solid #b3d9ff',
              display: 'flex',
              alignItems: 'center',
              gap: 1.2,
            }}
          >
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #0052CC 0%, #0066FF 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 700,
                fontSize: '0.9rem',
                boxShadow: '0 2px 8px rgba(0, 82, 204, 0.3)',
                flexShrink: 0,
              }}
            >
              {user?.full_name?.charAt(0) || 'U'}
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="body2" sx={{ fontWeight: 700, color: '#0052CC', noWrap: true, fontSize: '0.85rem' }}>
                {user?.full_name}
              </Typography>
              <Typography variant="caption" sx={{ color: '#0066FF', fontWeight: 600, fontSize: '0.7rem' }}>
                {user?.role}
              </Typography>
            </Box>
          </Box>

          {/* Navigation Menu */}
          <List sx={{ py: 1, px: 1.5, flex: 1, bgcolor: '#ffffff', overflowY: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
            {menuItems.map((item, idx) => (
              <ListItem
                key={item.id}
                component="button"
                onClick={() => handlePageChange(item.id)}
                selected={page === item.id}
                sx={{
                  borderRadius: '8px',
                  mb: 0.5,
                  cursor: 'pointer',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  position: 'relative',
                  overflow: 'hidden',
                  bgcolor: '#ffffff',
                  border: page === item.id ? '2px solid #0052CC' : '1px solid #e3f2fd',
                  '&.Mui-selected': {
                    bgcolor: 'linear-gradient(135deg, #f0f7ff 0%, #e3f2fd 100%)',
                    '& .MuiListItemIcon-root': {
                      color: '#0052CC',
                      transform: 'scale(1.1)',
                    },
                    '& .MuiListItemText-primary': {
                      color: '#0052CC',
                      fontWeight: 700,
                    },
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      bottom: 0,
                      width: '4px',
                      background: 'linear-gradient(180deg, #0052CC 0%, #0066FF 100%)',
                      borderRadius: '0 8px 8px 0',
                    },
                    '&:hover': {
                      bgcolor: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)',
                    },
                  },
                  '&:hover': {
                    bgcolor: '#f5f8fc',
                    border: '1px solid #0052CC',
                    '& .MuiListItemIcon-root': {
                      color: '#0066FF',
                    },
                  },
                  py: 0.9,
                  px: 1.5,
                  minHeight: 'auto',
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 36,
                    color: page === item.id ? '#0052CC' : '#0066FF',
                    transition: 'all 0.3s ease',
                    fontSize: '1.2rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{
                    fontSize: '0.85rem',
                    fontWeight: page === item.id ? 700 : 600,
                    color: page === item.id ? '#0052CC' : '#0052CC',
                    letterSpacing: '0.2px',
                  }}
                  sx={{ ml: 0.5 }}
                />
              </ListItem>
            ))}
          </List>

          {/* Logout Button */}
          <Box sx={{ p: 2, borderTop: '2px solid #e3f2fd' }}>
            <Button
              fullWidth
              startIcon={<LogoutIcon />}
              onClick={handleLogout}
              sx={{
                color: '#d32f2f',
                bgcolor: 'rgba(211, 47, 47, 0.08)',
                border: '1px solid #ffcdd2',
                borderRadius: '10px',
                py: 1.2,
                textTransform: 'none',
                fontWeight: 700,
                fontSize: '0.95rem',
                letterSpacing: '0.5px',
                transition: 'all 0.3s ease',
                '&:hover': {
                  bgcolor: '#ffebee',
                  borderColor: '#d32f2f',
                  transform: 'translateY(-2px)',
                  boxShadow: '0 4px 12px rgba(211, 47, 47, 0.2)',
                },
                '&:active': {
                  transform: 'translateY(0)',
                },
              }}
              variant="outlined"
            >
              Logout
            </Button>
          </Box>
        </Drawer>

        {/* Main Content */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            minHeight: '100vh',
            transition: 'margin 0.3s ease',
            marginLeft: !isMobile && sidebarOpen ? 0 : 0,
            width: {
              xs: '100%',
              md: sidebarOpen ? `calc(100% - ${drawerWidth}px)` : '100%',
            },
          }}
        >
          {/* Top App Bar */}
          <AppBar
            position="sticky"
            elevation={0}
            sx={{
              bgcolor: 'white',
              borderBottom: '1px solid #e0e0e0',
              color: '#0052CC',
            }}
          >
            <Toolbar>
              <IconButton
                edge="start"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                sx={{
                  mr: 2,
                  color: '#0052CC',
                  '&:hover': {
                    bgcolor: '#e3f2fd',
                  },
                }}
              >
                <MenuIcon />
              </IconButton>

              <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 600, color: '#0052CC' }}>
                {menuItems.find(item => item.id === page)?.label || 'Dashboard'}
              </Typography>

              {/* Mobile User Info */}
              {isMobile && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box
                    sx={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      bgcolor: '#0052CC',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontWeight: 700,
                      fontSize: '0.9rem',
                    }}
                  >
                    {user?.full_name?.charAt(0) || 'U'}
                  </Box>
                </Box>
              )}
            </Toolbar>
          </AppBar>

          {/* Page Content */}
          <Box
            sx={{
              flex: 1,
              overflow: 'auto',
              bgcolor: '#f5f8fc',
            }}
          >
            <Container
              maxWidth={false}
              sx={{
                py: 3,
                px: { xs: 2, sm: 3 },
              }}
            >
              <Box
                sx={{
                  bgcolor: 'white',
                  borderRadius: 2,
                  boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                  p: { xs: 2, sm: 3 },
                  minHeight: 'calc(100vh - 140px)',
                }}
              >
                {renderPage()}
              </Box>
            </Container>
          </Box>
        </Box>
      </Box>
    </>
  );
};

export default App;
