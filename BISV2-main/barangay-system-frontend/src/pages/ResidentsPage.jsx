// src/pages/ResidentsPage.jsx
import React, { useEffect, useRef, useState } from 'react';
import {
  Paper,
  Typography,
  Grid,
  TextField,
  MenuItem,
  Button,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  CircularProgress,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import SearchIcon from '@mui/icons-material/Search';
import api from '../api';
import * as XLSX from 'xlsx';

const initialForm = {
  last_name: '',
  first_name: '',
  middle_name: '',
  suffix: '',
  sex: 'Male',
  birthdate: '',
  civil_status: 'Single',
  contact_no: '',
  address: '',
};

const CIVIL_STATUS_OPTIONS = ['Single', 'Married', 'Widowed', 'Separated', 'Divorced'];

const normalizeDateInput = (value) => {
  if (!value) return '';
  const parsed = new Date(value);
  if (Number.isNaN(parsed)) return value;
  const local = new Date(parsed.getTime() - parsed.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};

const formatBirthdate = (value) => {
  if (!value) return '';
  const parsed = new Date(value);
  if (Number.isNaN(parsed)) return value;
  return parsed.toLocaleDateString('en-PH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const calculateAge = (value) => {
  if (!value) return '';
  const birth = new Date(value);
  if (Number.isNaN(birth)) return '';
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }
  return age >= 0 ? age : '';
};

const ResidentsPage = () => {
  const [residents, setResidents] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);

  const [search, setSearch] = useState('');
  const [sexFilter, setSexFilter] = useState('All');

  const [editOpen, setEditOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [updating, setUpdating] = useState(false);

  const fileInputRef = useRef(null);

  const fetchResidents = async () => {
    try {
      setLoading(true);
      const res = await api.get('/residents');
      setResidents(res.data);
    } catch (err) {
      console.error(err);
      alert('Error fetching residents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResidents();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await api.post('/residents', form);
      setForm(initialForm);
      fetchResidents();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error saving resident');
    } finally {
      setSaving(false);
    }
  };

  const handleEditClick = (resident) => {
    setEditData({ ...resident });
    setEditOpen(true);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditData((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditSave = async () => {
    try {
      setUpdating(true);
      await api.put(`/residents/${editData.id}`, editData);
      setEditOpen(false);
      setEditData(null);
      fetchResidents();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error updating resident');
    } finally {
      setUpdating(false);
    }
  };

  const handleEditClose = () => {
    setEditOpen(false);
    setEditData(null);
  };

  const handleExcelButtonClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleExcelChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImporting(true);
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      if (!sheetName) {
        throw new Error('The Excel file has no sheets.');
      }
      const worksheet = workbook.Sheets[sheetName];
      const rows = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

      if (!rows.length) {
        throw new Error('No data found in the first sheet.');
      }

      await api.post('/residents/import', { residents: rows });
      await fetchResidents();
      alert('Residents imported successfully.');
    } catch (err) {
      console.error('Error importing residents:', err);
      alert(
        err.response?.data?.message || err.message || 'Error importing residents.'
      );
    } finally {
      setImporting(false);
      event.target.value = '';
    }
  };

  const filteredResidents = residents.filter((r) => {
    const str = (
      `${r.last_name} ${r.first_name} ${r.middle_name || ''} ${
        r.address || ''
      }`
    ).toLowerCase();
    const matchSearch = str.includes(search.toLowerCase());
    const matchSex = sexFilter === 'All' || r.sex === sexFilter;
    return matchSearch && matchSex;
  });

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <Box
          component="img"
          src="/brgy-logo.png"
          alt="Barangay Logo"
          sx={{
            width: 45,
            height: 45,
            objectFit: 'contain',
          }}
        />
        <Typography variant="h5" sx={{ fontWeight: 600 }}>
          Residents
        </Typography>
      </Box>

      <Paper sx={{ p: 2, mb: 3 }} elevation={2}>
        <Typography variant="h6" gutterBottom>
          Add Resident
        </Typography>
        <Box component="form" onSubmit={handleSubmit} noValidate>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <TextField
                label="Last Name"
                name="last_name"
                value={form.last_name}
                onChange={handleChange}
                fullWidth
                required
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                label="First Name"
                name="first_name"
                value={form.first_name}
                onChange={handleChange}
                fullWidth
                required
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                label="Middle Name"
                name="middle_name"
                value={form.middle_name}
                onChange={handleChange}
                fullWidth
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                label="Suffix"
                name="suffix"
                value={form.suffix}
                onChange={handleChange}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                select
                label="Sex"
                name="sex"
                value={form.sex}
                onChange={handleChange}
                fullWidth
              >
                <MenuItem value="Male">Male</MenuItem>
                <MenuItem value="Female">Female</MenuItem>
                <MenuItem value="Other">Other</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                type="date"
                label="Birthdate"
                name="birthdate"
                value={normalizeDateInput(form.birthdate)}
                onChange={handleChange}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                select
                label="Civil Status"
                name="civil_status"
                value={form.civil_status}
                onChange={handleChange}
                fullWidth
              >
                {CIVIL_STATUS_OPTIONS.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                label="Contact No"
                name="contact_no"
                value={form.contact_no}
                onChange={handleChange}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} md={8}>
              <TextField
                label="Address"
                name="address"
                value={form.address}
                onChange={handleChange}
                fullWidth
              />
            </Grid>

            <Grid item xs={12}>
              <Button type="submit" variant="contained" disabled={saving}>
                {saving ? 'Saving...' : 'Add Resident'}
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Paper>

      <Paper sx={{ p: 2 }} elevation={2}>
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            flexWrap: 'wrap',
            mb: 2,
            alignItems: 'center',
          }}
        >
          <Typography variant="h6">Resident List</Typography>
          <TextField
            size="small"
            label="Search (name / address)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Sex</InputLabel>
            <Select
              label="Sex"
              value={sexFilter}
              onChange={(e) => setSexFilter(e.target.value)}
            >
              <MenuItem value="All">All</MenuItem>
              <MenuItem value="Male">Male</MenuItem>
              <MenuItem value="Female">Female</MenuItem>
              <MenuItem value="Other">Other</MenuItem>
            </Select>
          </FormControl>

          <Button
            variant="outlined"
            onClick={handleExcelButtonClick}
            disabled={importing}
          >
            {importing ? 'Importing...' : 'Select Excel File'}
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            hidden
            onChange={handleExcelChange}
          />
        </Box>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
            <CircularProgress />
          </Box>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell>Full Name</TableCell>
                  <TableCell>Sex</TableCell>
                  <TableCell>Birthdate</TableCell>
                  <TableCell>Age</TableCell>
                  <TableCell>Civil Status</TableCell>
                  <TableCell>Contact</TableCell>
                  <TableCell>Address</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredResidents.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.id}</TableCell>
                    <TableCell>
                      {r.last_name}, {r.first_name} {r.middle_name || ''}{' '}
                      {r.suffix || ''}
                    </TableCell>
                    <TableCell>{r.sex}</TableCell>
                    <TableCell>{formatBirthdate(r.birthdate)}</TableCell>
                    <TableCell>{calculateAge(r.birthdate)}</TableCell>
                    <TableCell>{r.civil_status || ''}</TableCell>
                    <TableCell>{r.contact_no || ''}</TableCell>
                    <TableCell>{r.address || ''}</TableCell>
                    <TableCell align="center">
                      <IconButton
                        size="small"
                        onClick={() => handleEditClick(r)}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onClose={handleEditClose} maxWidth="md" fullWidth>
        <DialogTitle>Edit Resident</DialogTitle>
        <DialogContent dividers>
          {editData && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={4}>
                <TextField
                  label="Last Name"
                  name="last_name"
                  value={editData.last_name}
                  onChange={handleEditChange}
                  fullWidth
                  required
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  label="First Name"
                  name="first_name"
                  value={editData.first_name}
                  onChange={handleEditChange}
                  fullWidth
                  required
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  label="Middle Name"
                  name="middle_name"
                  value={editData.middle_name || ''}
                  onChange={handleEditChange}
                  fullWidth
                />
              </Grid>

              <Grid item xs={12} md={3}>
                <TextField
                  label="Suffix"
                  name="suffix"
                  value={editData.suffix || ''}
                  onChange={handleEditChange}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField
                  select
                  label="Sex"
                  name="sex"
                  value={editData.sex}
                  onChange={handleEditChange}
                  fullWidth
                >
                  <MenuItem value="Male">Male</MenuItem>
                  <MenuItem value="Female">Female</MenuItem>
                  <MenuItem value="Other">Other</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField
                  type="date"
                  label="Birthdate"
                  name="birthdate"
                  value={normalizeDateInput(editData.birthdate)}
                  onChange={handleEditChange}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField
                  select
                  label="Civil Status"
                  name="civil_status"
                  value={editData.civil_status || ''}
                  onChange={handleEditChange}
                  fullWidth
                >
                  {CIVIL_STATUS_OPTIONS.map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  label="Contact No"
                  name="contact_no"
                  value={editData.contact_no || ''}
                  onChange={handleEditChange}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} md={8}>
                <TextField
                  label="Address"
                  name="address"
                  value={editData.address || ''}
                  onChange={handleEditChange}
                  fullWidth
                />
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleEditClose}>Cancel</Button>
          <Button
            onClick={handleEditSave}
            variant="contained"
            disabled={updating}
          >
            {updating ? 'Saving...' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ResidentsPage;
