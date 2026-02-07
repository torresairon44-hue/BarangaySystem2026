// src/pages/DashboardPage.jsx
import React, { useEffect, useState } from 'react';
import {
  Paper,
  Typography,
  Grid,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  IconButton,
  TextField,
  MenuItem,
  Chip,
  TablePagination,
} from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import HomeIcon from '@mui/icons-material/Home';
import ReportIcon from '@mui/icons-material/Report';
import DescriptionIcon from '@mui/icons-material/Description';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import HistoryIcon from '@mui/icons-material/History';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import FilterListIcon from '@mui/icons-material/FilterList';
import api from '../api';

const DashboardPage = () => {
  const [stats, setStats] = useState({
    totalResidents: 0,
    totalHouseholds: 0,
    totalIncidents: 0,
    totalCertificates: 0,
    recentActivities: [],
  });
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('dashboard'); // 'dashboard' or 'activityLog'
  const [currentUser, setCurrentUser] = useState(null);
  
  // Activity Log states
  const [allActivities, setAllActivities] = useState([]);
  const [filteredActivities, setFilteredActivities] = useState([]);
  const [filterUser, setFilterUser] = useState('all');
  const [filterAction, setFilterAction] = useState('all');
  const [filterDateRange, setFilterDateRange] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  // Get current user from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setCurrentUser(JSON.parse(storedUser));
      } catch (err) {
        console.error('Error parsing user data:', err);
      }
    }
  }, []);

  // Check if current user is admin
  const isAdmin = currentUser?.role === 'Admin';

  // Convert technical action to user-friendly description and extract API endpoint
  const formatAction = (action) => {
    if (!action) return { description: 'Unknown action', apiEndpoint: null };
    
    // Extract API endpoint before removing it
    const apiMatch = action.match(/\/(api\/[^\s]*)/);
    const apiEndpoint = apiMatch ? apiMatch[1] : null;
    
    // Remove HTTP method and /api prefix
    const cleanAction = action.replace(/^(GET|POST|PUT|DELETE|PATCH)\s+\/api\//, '');
    
    // Map common actions to readable descriptions
    const actionMap = {
      'auth/login': 'Logged in',
      'auth/register': 'Registered new account',
      'auth/logout': 'Logged out',
      'residents': 'Viewed residents list',
      'residents/\\d+': 'Viewed resident details',
      'households': 'Viewed households list',
      'households/\\d+': 'Viewed household details',
      'incidents': 'Viewed incidents list',
      'incidents/\\d+': 'Viewed incident details',
      'certificates': 'Viewed certificates list',
      'certificates/\\d+': 'Viewed certificate details',
      'officials': 'Viewed officials list',
      'officials/\\d+': 'Viewed official details',
      'services': 'Viewed services list',
    };

    let description = 'Unknown action';

    // Check if action contains POST/PUT/DELETE for creation/updates
    if (action.includes('POST')) {
      if (action.includes('residents')) description = 'Added new resident';
      else if (action.includes('households')) description = 'Added new household';
      else if (action.includes('incidents')) description = 'Reported new incident';
      else if (action.includes('certificates')) description = 'Issued new certificate';
      else if (action.includes('officials')) description = 'Added new official';
    }
    
    if (action.includes('PUT') || action.includes('PATCH')) {
      if (action.includes('residents')) description = 'Updated resident info';
      else if (action.includes('households')) description = 'Updated household info';
      else if (action.includes('incidents')) description = 'Updated incident';
      else if (action.includes('certificates')) description = 'Updated certificate';
      else if (action.includes('officials')) description = 'Updated official info';
    }
    
    if (action.includes('DELETE')) {
      if (action.includes('residents')) description = 'Deleted resident';
      else if (action.includes('households')) description = 'Deleted household';
      else if (action.includes('incidents')) description = 'Deleted incident';
      else if (action.includes('certificates')) description = 'Deleted certificate';
      else if (action.includes('officials')) description = 'Deleted official';
    }

    // Try to match against action map
    if (description === 'Unknown action') {
      for (const [pattern, desc] of Object.entries(actionMap)) {
        if (new RegExp(pattern).test(cleanAction)) {
          description = desc;
          break;
        }
      }
    }

    // Return cleaned action if no match found
    if (description === 'Unknown action') {
      description = cleanAction.replace(/\//g, ' › ');
    }

    return { description, apiEndpoint };
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [residents, households, incidents, certificates, activities] = await Promise.all([
        api.get('/residents'),
        api.get('/households'),
        api.get('/incidents'),
        api.get('/certificates'),
        api.get('/activities/recent').catch(() => ({ data: [] })),
      ]);

      console.log('Dashboard Data:', {
        residents: residents.data.length,
        households: households.data.length,
        incidents: incidents.data.length,
        certificates: certificates.data.length,
      });

      const activitiesData = activities.data || [];
      
      setStats({
        totalResidents: residents.data.length,
        totalHouseholds: households.data.length,
        totalIncidents: incidents.data.length,
        totalCertificates: certificates.data.length,
        recentActivities: activitiesData.slice(0, 10),
      });
      
      setAllActivities(activitiesData);
      setFilteredActivities(activitiesData);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Filter activities based on selected filters
  useEffect(() => {
    let filtered = [...allActivities];

    // Filter by user
    if (filterUser !== 'all') {
      filtered = filtered.filter(activity => 
        (activity.username || activity.user) === filterUser
      );
    }

    // Filter by action type
    if (filterAction !== 'all') {
      filtered = filtered.filter((activity) => {
        const formatted = formatAction(activity.action);
        const desc = (formatted?.description || '').toLowerCase();
        return desc.includes(filterAction.toLowerCase());
      });
    }

    // Filter by date range
    if (filterDateRange !== 'all') {
      const now = new Date();
      const activityDate = (activity) => new Date(activity.timestamp || activity.created_at);
      
      if (filterDateRange === 'today') {
        filtered = filtered.filter(activity => {
          const date = activityDate(activity);
          return date.toDateString() === now.toDateString();
        });
      } else if (filterDateRange === 'week') {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        filtered = filtered.filter(activity => activityDate(activity) >= weekAgo);
      } else if (filterDateRange === 'month') {
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        filtered = filtered.filter(activity => activityDate(activity) >= monthAgo);
      }
    }

    setFilteredActivities(filtered);
    setPage(0); // Reset to first page when filters change
  }, [filterUser, filterAction, filterDateRange, allActivities]);

  // Get unique users for filter dropdown
  const getUniqueUsers = () => {
    const users = new Set();
    allActivities.forEach(activity => {
      const user = activity.username || activity.user;
      if (user) users.add(user);
    });
    return Array.from(users).sort();
  };

  const StatCard = ({ title, value, icon, color }) => (
    <Card
      sx={{
        height: '100%',
        background: `linear-gradient(135deg, ${color}15 0%, ${color}05 100%)`,
        border: `2px solid ${color}30`,
        transition: 'all 0.3s ease',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: `0 8px 16px ${color}20`,
        },
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              {title}
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 700, color }}>
              {value}
            </Typography>
          </Box>
          <Box
            sx={{
              bgcolor: color,
              borderRadius: '12px',
              p: 1.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {React.cloneElement(icon, { sx: { fontSize: 40, color: 'white' } })}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress size={60} />
      </Box>
    );
  }

  // Activity Log View
  if (viewMode === 'activityLog') {
    const paginatedActivities = filteredActivities.slice(
      page * rowsPerPage,
      page * rowsPerPage + rowsPerPage
    );

    return (
      <Box sx={{ maxWidth: '100%', height: '100%' }}>
        {/* Header */}
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <IconButton 
              onClick={() => setViewMode('dashboard')}
              sx={{ 
                bgcolor: '#f5f5f5',
                '&:hover': { bgcolor: '#e0e0e0' }
              }}
            >
              <ArrowBackIcon />
            </IconButton>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 700, color: '#0052CC', mb: 0.5 }}>
                📋 Activity Log
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Complete history of all system activities
              </Typography>
            </Box>
          </Box>
          <Chip 
            label={`${filteredActivities.length} Total Activities`}
            color="primary"
            sx={{ fontWeight: 600 }}
          />
        </Box>

        {/* Filters */}
        <Paper sx={{ p: 3, mb: 3, borderRadius: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <FilterListIcon color="primary" />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Filters
            </Typography>
          </Box>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                select
                fullWidth
                label="User"
                value={filterUser}
                onChange={(e) => setFilterUser(e.target.value)}
                size="small"
              >
                <MenuItem value="all">All Users</MenuItem>
                {getUniqueUsers().map(user => (
                  <MenuItem key={user} value={user}>{user}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                select
                fullWidth
                label="Action Type"
                value={filterAction}
                onChange={(e) => setFilterAction(e.target.value)}
                size="small"
              >
                <MenuItem value="all">All Actions</MenuItem>
                <MenuItem value="logged">Login/Logout</MenuItem>
                <MenuItem value="added">Added Records</MenuItem>
                <MenuItem value="updated">Updated Records</MenuItem>
                <MenuItem value="deleted">Deleted Records</MenuItem>
                <MenuItem value="viewed">Viewed Records</MenuItem>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                select
                fullWidth
                label="Date Range"
                value={filterDateRange}
                onChange={(e) => setFilterDateRange(e.target.value)}
                size="small"
              >
                <MenuItem value="all">All Time</MenuItem>
                <MenuItem value="today">Today</MenuItem>
                <MenuItem value="week">Last 7 Days</MenuItem>
                <MenuItem value="month">Last 30 Days</MenuItem>
              </TextField>
            </Grid>
          </Grid>
        </Paper>

        {/* Activity Log Table */}
        <Paper sx={{ borderRadius: 2 }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.9rem' }}>Action</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.9rem' }}>User</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.9rem' }}>Details</TableCell>
                  {isAdmin && (
                    <>
                      <TableCell sx={{ fontWeight: 700, fontSize: '0.9rem' }}>API Endpoint</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: '0.9rem' }}>IP Address</TableCell>
                    </>
                  )}
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.9rem' }}>Date & Time</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedActivities.length > 0 ? (
                  paginatedActivities.map((activity, index) => {
                    const { description, apiEndpoint } = formatAction(activity.action);
                    return (
                      <TableRow 
                        key={index} 
                        sx={{ 
                          '&:hover': { bgcolor: '#f5f8fc' },
                          transition: 'background-color 0.2s'
                        }}
                      >
                        <TableCell>
                          <Chip 
                            label={description} 
                            size="small"
                            sx={{ 
                              fontWeight: 500,
                              bgcolor: activity.action.includes('DELETE') ? '#ffebee' : 
                                       activity.action.includes('POST') ? '#e8f5e9' :
                                       activity.action.includes('PUT') ? '#fff3e0' : '#e3f2fd',
                              color: activity.action.includes('DELETE') ? '#c62828' :
                                     activity.action.includes('POST') ? '#2e7d32' :
                                     activity.action.includes('PUT') ? '#e65100' : '#1565c0'
                            }}
                          />
                        </TableCell>
                        <TableCell sx={{ fontWeight: 500 }}>
                          {activity.username || activity.user || 'System'}
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
                          {activity.details || '-'}
                        </TableCell>
                        {isAdmin && (
                          <>
                            <TableCell sx={{ fontSize: '0.875rem', fontFamily: 'monospace', maxWidth: 200 }}>
                              <Typography 
                                variant="caption" 
                                sx={{ 
                                  bgcolor: '#f0f0f0',
                                  p: 1,
                                  borderRadius: 1,
                                  display: 'block',
                                  wordBreak: 'break-all'
                                }}
                              >
                                {apiEndpoint || '-'}
                              </Typography>
                            </TableCell>
                            <TableCell sx={{ fontSize: '0.875rem', fontFamily: 'monospace' }}>
                              {activity.ip_address || '-'}
                            </TableCell>
                          </>
                        )}
                        <TableCell sx={{ fontSize: '0.875rem' }}>
                          {new Date(activity.timestamp || activity.created_at).toLocaleString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit'
                          })}
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} sx={{ textAlign: 'center', py: 8 }}>
                      <HistoryIcon sx={{ fontSize: 48, color: '#bdbdbd', mb: 2 }} />
                      <Typography variant="body1" color="text.secondary">
                        No activities found matching your filters
                      </Typography>
                      <Button 
                        variant="text" 
                        onClick={() => {
                          setFilterUser('all');
                          setFilterAction('all');
                          setFilterDateRange('all');
                        }}
                        sx={{ mt: 2, textTransform: 'none' }}
                      >
                        Clear Filters
                      </Button>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component="div"
            count={filteredActivities.length}
            page={page}
            onPageChange={(e, newPage) => setPage(newPage)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
            rowsPerPageOptions={[10, 25, 50, 100]}
          />
        </Paper>
      </Box>
    );
  }

  // Dashboard View
  return (
    <Box sx={{ maxWidth: '100%', height: '100%' }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            component="img"
            src="/brgy-logo.png"
            alt="Barangay Logo"
            sx={{
              width: 55,
              height: 55,
              objectFit: 'contain',
            }}
          />
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#0052CC', mb: 0.5 }}>
              Dashboard
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Overview of your barangay information system
            </Typography>
          </Box>
        </Box>
        <Button
          variant="outlined"
          onClick={fetchDashboardData}
          sx={{ borderRadius: 2, textTransform: 'none' }}
        >
          Refresh
        </Button>
      </Box>

      <Grid container spacing={2.5}>
        {/* Statistics Cards */}
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            title="Total Residents"
            value={stats.totalResidents}
            icon={<PeopleIcon />}
            color="#2196F3"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            title="Total Households"
            value={stats.totalHouseholds}
            icon={<HomeIcon />}
            color="#4CAF50"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            title="Total Incidents"
            value={stats.totalIncidents}
            icon={<ReportIcon />}
            color="#FF9800"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            title="Certificates Issued"
            value={stats.totalCertificates}
            icon={<DescriptionIcon />}
            color="#9C27B0"
          />
        </Grid>

        {/* Quick Stats */}
        <Grid size={{ xs: 12, lg: 6 }}>
          <Paper sx={{ p: 3, height: '100%', borderRadius: 2 }}>
            <Typography variant="h6" sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1, fontWeight: 600 }}>
              <TrendingUpIcon color="primary" />
              System Overview
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Box sx={{ p: 2, bgcolor: '#f0fdf4', borderRadius: 2, border: '1px solid #86efac' }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                    Active Status
                  </Typography>
                  <Typography variant="h6" sx={{ color: '#16a34a', fontWeight: 600 }}>
                    ✓ Operational
                  </Typography>
                </Box>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Box sx={{ p: 2, bgcolor: '#eff6ff', borderRadius: 2, border: '1px solid #93c5fd' }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                    Database Status
                  </Typography>
                  <Typography variant="h6" sx={{ color: '#2563eb', fontWeight: 600 }}>
                    ✓ Connected
                  </Typography>
                </Box>
              </Grid>
              <Grid size={{ xs: 12 }}>
                <Box sx={{ p: 2, bgcolor: '#fafafa', borderRadius: 2, border: '1px solid #e0e0e0' }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                    Last Updated
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {new Date().toLocaleString('en-US', { 
                      month: 'short', 
                      day: 'numeric', 
                      year: 'numeric', 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* Recent Activities / Activity Log */}
        <Grid size={{ xs: 12, lg: 6 }}>
          <Paper sx={{ p: 3, height: '100%', borderRadius: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Activity Log
              </Typography>
              <Button
                variant="text"
                size="small"
                endIcon={<HistoryIcon />}
                onClick={() => setViewMode('activityLog')}
                sx={{ 
                  textTransform: 'none',
                  fontWeight: 600,
                  '&:hover': { bgcolor: '#f5f5f5' }
                }}
              >
                View All
              </Button>
            </Box>
            {stats.recentActivities.length > 0 ? (
              <TableContainer sx={{ maxHeight: 340 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, bgcolor: '#f5f5f5' }}>Action</TableCell>
                      <TableCell sx={{ fontWeight: 600, bgcolor: '#f5f5f5' }}>User</TableCell>
                      <TableCell sx={{ fontWeight: 600, bgcolor: '#f5f5f5' }}>Time</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {stats.recentActivities.map((activity, index) => (
                      <TableRow key={index} sx={{ '&:hover': { bgcolor: '#f5f8fc' } }}>
                        <TableCell sx={{ fontSize: '0.875rem' }}>{formatAction(activity.action).description}</TableCell>
                        <TableCell 
                          sx={{ 
                            fontSize: '0.875rem',
                            fontWeight: 500,
                            color: '#0052CC',
                            cursor: 'pointer',
                            '&:hover': { textDecoration: 'underline' }
                          }}
                          onClick={() => {
                            setFilterUser(activity.username || activity.user);
                            setViewMode('activityLog');
                          }}
                        >
                          {activity.username || activity.user}
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.875rem' }}>
                          {new Date(activity.timestamp || activity.created_at).toLocaleString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Box sx={{ textAlign: 'center', py: 6, bgcolor: '#f5f5f5', borderRadius: 2 }}>
                <Typography variant="body1" color="text.secondary">
                  No recent activities found
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Activities will appear here once users perform actions
                </Typography>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default DashboardPage;
