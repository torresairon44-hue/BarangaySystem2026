// src/pages/HouseholdsPage.jsx
import React, { useEffect, useMemo, useState } from 'react';
import {
  Paper,
  Typography,
  Grid,
  TextField,
  Button,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Box,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  FormControlLabel,
  Switch,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import api from '../api';

const today = new Date().toISOString().split('T')[0];

const statusOptions = ['active', 'inactive', 'relocated', 'dissolved'];
const incomeOptions = ['below_poverty', 'low', 'middle', 'high'];
const housingOptions = ['owned', 'rented', 'borrowed', 'informal'];
const classificationOptions = ['indigent', 'low_income', 'middle_class', 'others'];

const initialHouseholdForm = {
  household_name: '',
  address: '',
  purok: '',
  barangay_zone: '',
  household_head_id: '',
  status: 'active',
  income_level: '',
  housing_type: '',
  classification: '',
  is_4ps_beneficiary: false,
  has_senior: false,
  has_pwd: false,
  is_indigent: false,
  water_access: false,
  electricity_access: false,
  date_registered: today,
  last_verified_at: '',
  notes: '',
};

const booleanKeys = [
  'is_4ps_beneficiary',
  'has_senior',
  'has_pwd',
  'is_indigent',
  'water_access',
  'electricity_access',
];

const normalizeBool = (value) => value === true || value === 1 || value === '1';

const hydrateHousehold = (h) => {
  const hydrated = { ...h };
  booleanKeys.forEach((k) => {
    if (k in hydrated) hydrated[k] = normalizeBool(hydrated[k]);
  });
  return hydrated;
};

const formatDateDisplay = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
};

const HouseholdsPage = () => {
  const [households, setHouseholds] = useState([]);
  const [residents, setResidents] = useState([]);
  const [selectedHousehold, setSelectedHousehold] = useState(null);
  const [members, setMembers] = useState([]);
  const [householdForm, setHouseholdForm] = useState(initialHouseholdForm);
  const [memberForm, setMemberForm] = useState({
    resident_id: '',
    relation_to_head: '',
  });

  const [purokFilter, setPurokFilter] = useState('All');
  const [searchName, setSearchName] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [editOpen, setEditOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    fetchHouseholds();
    fetchResidents();
  }, []);

  const fetchHouseholds = async () => {
    try {
      const res = await api.get('/households');
      setHouseholds(res.data.map((h) => hydrateHousehold(h)));
    } catch (err) {
      console.error(err);
      alert('Error fetching households');
    }
  };

  const fetchResidents = async () => {
    try {
      const res = await api.get('/residents');
      setResidents(res.data);
    } catch (err) {
      console.error(err);
      alert('Error fetching residents');
    }
  };

  const fetchMembers = async (householdId) => {
    try {
      const res = await api.get(`/households/${householdId}/members`);
      setMembers(res.data);
    } catch (err) {
      console.error(err);
      alert('Error fetching household members');
    }
  };

  const onHouseholdFormChange = (e) => {
    const { name, value } = e.target;
    setHouseholdForm((prev) => ({ ...prev, [name]: value }));
  };

  const onMemberFormChange = (e) => {
    const { name, value } = e.target;
    setMemberForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateHousehold = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/households', householdForm);
      setHouseholdForm(initialHouseholdForm);
      fetchHouseholds();
      setSelectedHousehold(hydrateHousehold(res.data));
      fetchMembers(res.data.id);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error creating household');
    }
  };

  const handleSelectHousehold = (h) => {
    setSelectedHousehold(hydrateHousehold(h));
    fetchMembers(h.id);
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!selectedHousehold) {
      alert('Select a household first.');
      return;
    }
    if (!memberForm.resident_id) {
      alert('Select a resident.');
      return;
    }

    try {
      await api.post(`/households/${selectedHousehold.id}/members`, memberForm);
      setMemberForm({ resident_id: '', relation_to_head: '' });
      fetchMembers(selectedHousehold.id);
      fetchHouseholds();
    } catch (err) {
      console.error(err);
      alert('Error adding member');
    }
  };

  // Filters
  const purokOptions = useMemo(() => {
    const set = new Set();
    households.forEach((h) => {
      if (h.purok) set.add(h.purok);
    });
    return Array.from(set).sort();
  }, [households]);

  const filteredHouseholds = households.filter((h) => {
    const matchPurok = purokFilter === 'All' || h.purok === purokFilter;
    const matchStatus = statusFilter === 'All' || h.status === statusFilter;
    const matchName =
      h.household_name.toLowerCase().includes(searchName.toLowerCase()) ||
      h.address.toLowerCase().includes(searchName.toLowerCase()) ||
      (h.head_last_name || '').toLowerCase().includes(searchName.toLowerCase()) ||
      (h.head_first_name || '').toLowerCase().includes(searchName.toLowerCase());
    return matchPurok && matchStatus && matchName;
  });

  const handleEditClick = (household) => {
    setEditData(hydrateHousehold(household));
    setEditOpen(true);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditData((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditToggle = (name) => (e) => {
    setEditData((prev) => ({ ...prev, [name]: e.target.checked }));
  };

  const handleFormToggle = (name) => (e) => {
    setHouseholdForm((prev) => ({ ...prev, [name]: e.target.checked }));
  };

  const handleEditSave = async () => {
    try {
      setSavingEdit(true);
      await api.put(`/households/${editData.id}`, editData);
      setEditOpen(false);
      setEditData(null);
      fetchHouseholds();
      if (selectedHousehold && selectedHousehold.id === editData.id) {
        setSelectedHousehold(editData);
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error updating household');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleEditClose = () => {
    setEditOpen(false);
    setEditData(null);
  };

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
          Households
        </Typography>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3, mb: 3 }} elevation={2}>
            <Typography variant="h6" gutterBottom sx={{ mb: 2.5 }}>
              Create Household
            </Typography>
            <Box component="form" onSubmit={handleCreateHousehold} noValidate>
              <Grid container spacing={2.5}>
                <Grid item xs={12}>
                  <TextField
                    label="Household Name"
                    name="household_name"
                    value={householdForm.household_name}
                    onChange={onHouseholdFormChange}
                    fullWidth
                    required
                    size="medium"
                    sx={{ '& .MuiInputBase-input': { fontSize: '1rem' } }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    label="Address"
                    name="address"
                    value={householdForm.address}
                    onChange={onHouseholdFormChange}
                    fullWidth
                    required
                    size="medium"
                    sx={{ '& .MuiInputBase-input': { fontSize: '1rem' } }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Purok"
                    name="purok"
                    value={householdForm.purok}
                    onChange={onHouseholdFormChange}
                    fullWidth
                    size="medium"
                    sx={{ '& .MuiInputBase-input': { fontSize: '1rem' } }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Zone / Sitio"
                    name="barangay_zone"
                    value={householdForm.barangay_zone}
                    onChange={onHouseholdFormChange}
                    fullWidth
                    size="medium"
                    sx={{ '& .MuiInputBase-input': { fontSize: '1rem' } }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel sx={{ fontSize: '1.05rem' }}>Household Head</InputLabel>
                    <Select
                      label="Household Head"
                      name="household_head_id"
                      value={householdForm.household_head_id}
                      onChange={onHouseholdFormChange}
                      size="medium"
                      sx={{
                        fontSize: '1.1rem',
                        '& .MuiOutlinedInput-input': { padding: '14px 14px' },
                      }}
                    >
                      <MenuItem value="">
                        <em>Unassigned</em>
                      </MenuItem>
                      {residents.map((r) => (
                        <MenuItem key={r.id} value={r.id} sx={{ fontSize: '1rem' }}>
                          {r.last_name}, {r.first_name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel sx={{ fontSize: '1.05rem' }}>Status</InputLabel>
                    <Select
                      label="Status"
                      name="status"
                      value={householdForm.status}
                      onChange={onHouseholdFormChange}
                      size="medium"
                      sx={{
                        fontSize: '1.1rem',
                        '& .MuiOutlinedInput-input': { padding: '14px 14px' },
                      }}
                    >
                      {statusOptions.map((s) => (
                        <MenuItem key={s} value={s} sx={{ fontSize: '1rem' }}>
                          {s}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel sx={{ fontSize: '1.05rem' }}>Income Level</InputLabel>
                    <Select
                      label="Income Level"
                      name="income_level"
                      value={householdForm.income_level}
                      onChange={onHouseholdFormChange}
                      size="medium"
                      sx={{
                        fontSize: '1.1rem',
                        '& .MuiOutlinedInput-input': { padding: '14px 14px' },
                      }}
                    >
                      <MenuItem value="">
                        <em>Not set</em>
                      </MenuItem>
                      {incomeOptions.map((s) => (
                        <MenuItem key={s} value={s} sx={{ fontSize: '1rem' }}>
                          {s}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel sx={{ fontSize: '1.05rem' }}>Housing Type</InputLabel>
                    <Select
                      label="Housing Type"
                      name="housing_type"
                      value={householdForm.housing_type}
                      onChange={onHouseholdFormChange}
                      size="medium"
                      sx={{
                        fontSize: '1.1rem',
                        '& .MuiOutlinedInput-input': { padding: '14px 14px' },
                      }}
                    >
                      <MenuItem value="">
                        <em>Not set</em>
                      </MenuItem>
                      {housingOptions.map((s) => (
                        <MenuItem key={s} value={s} sx={{ fontSize: '1rem' }}>
                          {s}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel sx={{ fontSize: '1.05rem' }}>Classification</InputLabel>
                    <Select
                      label="Classification"
                      name="classification"
                      value={householdForm.classification}
                      onChange={onHouseholdFormChange}
                      size="medium"
                      sx={{
                        fontSize: '1.1rem',
                        '& .MuiOutlinedInput-input': { padding: '14px 14px' },
                      }}
                    >
                      <MenuItem value="">
                        <em>Not set</em>
                      </MenuItem>
                      {classificationOptions.map((s) => (
                        <MenuItem key={s} value={s} sx={{ fontSize: '1rem' }}>
                          {s}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    type="date"
                    label="Date Registered"
                    name="date_registered"
                    value={householdForm.date_registered}
                    onChange={onHouseholdFormChange}
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    size="medium"
                    sx={{ '& .MuiInputBase-input': { fontSize: '1rem' } }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    type="date"
                    label="Last Verified"
                    name="last_verified_at"
                    value={householdForm.last_verified_at}
                    onChange={onHouseholdFormChange}
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    size="medium"
                    sx={{ '& .MuiInputBase-input': { fontSize: '1rem' } }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    label="Notes"
                    name="notes"
                    value={householdForm.notes}
                    onChange={onHouseholdFormChange}
                    fullWidth
                    multiline
                    minRows={3}
                    size="medium"
                    sx={{ '& .MuiInputBase-input': { fontSize: '1rem' } }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={householdForm.is_4ps_beneficiary}
                        onChange={handleFormToggle('is_4ps_beneficiary')}
                      />
                    }
                    label="4Ps Beneficiary"
                    sx={{ fontWeight: 500 }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={householdForm.is_indigent}
                        onChange={handleFormToggle('is_indigent')}
                      />
                    }
                    label="Indigent"
                    sx={{ fontWeight: 500 }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={householdForm.has_senior}
                        onChange={handleFormToggle('has_senior')}
                      />
                    }
                    label="Has Senior"
                    sx={{ fontWeight: 500 }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={householdForm.has_pwd}
                        onChange={handleFormToggle('has_pwd')}
                      />
                    }
                    label="Has PWD"
                    sx={{ fontWeight: 500 }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={householdForm.water_access}
                        onChange={handleFormToggle('water_access')}
                      />
                    }
                    label="Has Safe Water"
                    sx={{ fontWeight: 500 }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={householdForm.electricity_access}
                        onChange={handleFormToggle('electricity_access')}
                      />
                    }
                    label="Has Electricity"
                    sx={{ fontWeight: 500 }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Button type="submit" variant="contained" size="large" sx={{ py: 1.2, fontSize: '1rem' }}>
                    Save Household
                  </Button>
                </Grid>
              </Grid>
            </Box>
          </Paper>

          <Paper sx={{ p: 2 }} elevation={2}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 1.5,
                mb: 2,
              }}
            >
              <Typography variant="h6">Household List</Typography>
              <TextField
                size="small"
                label="Search (household / address / head)"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
              />
              <Grid container spacing={1.5}>
                <Grid item xs={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Purok</InputLabel>
                    <Select
                      label="Purok"
                      value={purokFilter}
                      onChange={(e) => setPurokFilter(e.target.value)}
                    >
                      <MenuItem value="All">All</MenuItem>
                      {purokOptions.map((p) => (
                        <MenuItem key={p} value={p}>
                          {p}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Status</InputLabel>
                    <Select
                      label="Status"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <MenuItem value="All">All</MenuItem>
                      {statusOptions.map((s) => (
                        <MenuItem key={s} value={s}>
                          {s}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </Box>

            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>ID</TableCell>
                    <TableCell>Code</TableCell>
                    <TableCell>Household Name</TableCell>
                    <TableCell>Head</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Members</TableCell>
                    <TableCell align="center">Actions</TableCell>
                    <TableCell align="center">Select</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredHouseholds.map((h) => (
                    <TableRow
                      key={h.id}
                      hover
                      selected={selectedHousehold?.id === h.id}
                    >
                      <TableCell>{h.id}</TableCell>
                      <TableCell>{h.household_code || '—'}</TableCell>
                      <TableCell>{h.household_name}</TableCell>
                      <TableCell>
                        {h.head_last_name ? `${h.head_last_name}, ${h.head_first_name}` : '—'}
                      </TableCell>
                      <TableCell>{h.status || '—'}</TableCell>
                      <TableCell>{h.member_count}</TableCell>
                      <TableCell align="center">
                        <IconButton
                          size="small"
                          onClick={() => handleEditClick(h)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                      <TableCell align="center">
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => handleSelectHousehold(h)}
                        >
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={7}>
          {selectedHousehold ? (
            <Paper sx={{ p: 2 }} elevation={2}>
              <Typography variant="h6" gutterBottom>
                Household Profile: {selectedHousehold.household_name} (ID {selectedHousehold.id})
              </Typography>

              <Grid container spacing={1.5} sx={{ mb: 2 }}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Code
                  </Typography>
                  <Typography variant="subtitle1">{selectedHousehold.household_code || '—'}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Head
                  </Typography>
                  <Typography variant="subtitle1">
                    {selectedHousehold.head_last_name
                      ? `${selectedHousehold.head_last_name}, ${selectedHousehold.head_first_name}`
                      : 'Unassigned'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Status
                  </Typography>
                  <Typography variant="subtitle1">{selectedHousehold.status || '—'}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Members
                  </Typography>
                  <Typography variant="subtitle1">{selectedHousehold.member_count}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Income Level
                  </Typography>
                  <Typography variant="subtitle1">{selectedHousehold.income_level || '—'}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Housing Type
                  </Typography>
                  <Typography variant="subtitle1">{selectedHousehold.housing_type || '—'}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Classification
                  </Typography>
                  <Typography variant="subtitle1">{selectedHousehold.classification || '—'}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Zone / Purok
                  </Typography>
                  <Typography variant="subtitle1">
                    {selectedHousehold.barangay_zone || selectedHousehold.purok || '—'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Date Registered
                  </Typography>
                  <Typography variant="subtitle1">{formatDateDisplay(selectedHousehold.date_registered)}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Last Verified
                  </Typography>
                  <Typography variant="subtitle1">{formatDateDisplay(selectedHousehold.last_verified_at)}</Typography>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography variant="body2" color="text.secondary">
                    4Ps Beneficiary
                  </Typography>
                  <Typography variant="subtitle1">
                    {selectedHousehold.is_4ps_beneficiary ? 'Yes' : 'No'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography variant="body2" color="text.secondary">
                    Has Senior
                  </Typography>
                  <Typography variant="subtitle1">
                    {selectedHousehold.has_senior ? 'Yes' : 'No'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography variant="body2" color="text.secondary">
                    Has PWD
                  </Typography>
                  <Typography variant="subtitle1">
                    {selectedHousehold.has_pwd ? 'Yes' : 'No'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography variant="body2" color="text.secondary">
                    Indigent
                  </Typography>
                  <Typography variant="subtitle1">
                    {selectedHousehold.is_indigent ? 'Yes' : 'No'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography variant="body2" color="text.secondary">
                    Water Access
                  </Typography>
                  <Typography variant="subtitle1">
                    {selectedHousehold.water_access ? 'Yes' : 'No'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography variant="body2" color="text.secondary">
                    Electricity
                  </Typography>
                  <Typography variant="subtitle1">
                    {selectedHousehold.electricity_access ? 'Yes' : 'No'}
                  </Typography>
                </Grid>
                {selectedHousehold.notes ? (
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">
                      Notes
                    </Typography>
                    <Typography variant="subtitle1">{selectedHousehold.notes}</Typography>
                  </Grid>
                ) : null}
              </Grid>

              <Divider sx={{ mb: 2 }} />

              <Typography variant="subtitle1" gutterBottom>
                Add Member
              </Typography>
              <Box
                component="form"
                onSubmit={handleAddMember}
                noValidate
                sx={{ mb: 2 }}
              >
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <FormControl fullWidth>
                      <InputLabel>Resident</InputLabel>
                      <Select
                        label="Resident"
                        name="resident_id"
                        value={memberForm.resident_id}
                        onChange={onMemberFormChange}
                      >
                        <MenuItem value="">
                          <em>None</em>
                        </MenuItem>
                        {residents.map((r) => (
                          <MenuItem key={r.id} value={r.id}>
                            {r.last_name}, {r.first_name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      label="Relation to Head"
                      name="relation_to_head"
                      value={memberForm.relation_to_head}
                      onChange={onMemberFormChange}
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Button type="submit" variant="contained">
                      Add Member
                    </Button>
                  </Grid>
                </Grid>
              </Box>

              <Divider sx={{ mb: 2 }} />

              <Typography variant="subtitle1" gutterBottom>
                Members
              </Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>ID</TableCell>
                      <TableCell>Resident</TableCell>
                      <TableCell>Relation</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {members.map((m) => (
                      <TableRow key={m.id}>
                        <TableCell>{m.id}</TableCell>
                        <TableCell>
                          {m.last_name}, {m.first_name}
                        </TableCell>
                        <TableCell>{m.relation_to_head || ''}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          ) : (
            <Typography variant="body1">
              Select a household from the left to view and manage members.
            </Typography>
          )}
        </Grid>
      </Grid>

      {/* Edit Household Dialog */}
      <Dialog open={editOpen} onClose={handleEditClose} maxWidth="md" fullWidth>
        <DialogTitle>Edit Household</DialogTitle>
        <DialogContent dividers>
          {editData && (
            <Box sx={{ mt: 1 }}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    label="Household Name"
                    name="household_name"
                    value={editData.household_name}
                    onChange={handleEditChange}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    label="Address"
                    name="address"
                    value={editData.address}
                    onChange={handleEditChange}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    label="Purok"
                    name="purok"
                    value={editData.purok || ''}
                    onChange={handleEditChange}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    label="Zone / Sitio"
                    name="barangay_zone"
                    value={editData.barangay_zone || ''}
                    onChange={handleEditChange}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>Household Head</InputLabel>
                    <Select
                      label="Household Head"
                      name="household_head_id"
                      value={editData.household_head_id || ''}
                      onChange={handleEditChange}
                    >
                      <MenuItem value="">
                        <em>Unassigned</em>
                      </MenuItem>
                      {residents.map((r) => (
                        <MenuItem key={r.id} value={r.id}>
                          {r.last_name}, {r.first_name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Status</InputLabel>
                    <Select
                      label="Status"
                      name="status"
                      value={editData.status || 'active'}
                      onChange={handleEditChange}
                    >
                      {statusOptions.map((s) => (
                        <MenuItem key={s} value={s}>
                          {s}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Income Level</InputLabel>
                    <Select
                      label="Income Level"
                      name="income_level"
                      value={editData.income_level || ''}
                      onChange={handleEditChange}
                    >
                      <MenuItem value="">
                        <em>Not set</em>
                      </MenuItem>
                      {incomeOptions.map((s) => (
                        <MenuItem key={s} value={s}>
                          {s}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Housing Type</InputLabel>
                    <Select
                      label="Housing Type"
                      name="housing_type"
                      value={editData.housing_type || ''}
                      onChange={handleEditChange}
                    >
                      <MenuItem value="">
                        <em>Not set</em>
                      </MenuItem>
                      {housingOptions.map((s) => (
                        <MenuItem key={s} value={s}>
                          {s}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Classification</InputLabel>
                    <Select
                      label="Classification"
                      name="classification"
                      value={editData.classification || ''}
                      onChange={handleEditChange}
                    >
                      <MenuItem value="">
                        <em>Not set</em>
                      </MenuItem>
                      {classificationOptions.map((s) => (
                        <MenuItem key={s} value={s}>
                          {s}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    type="date"
                    label="Date Registered"
                    name="date_registered"
                    value={editData.date_registered || ''}
                    onChange={handleEditChange}
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    type="date"
                    label="Last Verified"
                    name="last_verified_at"
                    value={editData.last_verified_at || ''}
                    onChange={handleEditChange}
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    label="Notes"
                    name="notes"
                    value={editData.notes || ''}
                    onChange={handleEditChange}
                    fullWidth
                    multiline
                    minRows={2}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={!!editData.is_4ps_beneficiary}
                        onChange={handleEditToggle('is_4ps_beneficiary')}
                      />
                    }
                    label="4Ps Beneficiary"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={!!editData.is_indigent}
                        onChange={handleEditToggle('is_indigent')}
                      />
                    }
                    label="Indigent"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={!!editData.has_senior}
                        onChange={handleEditToggle('has_senior')}
                      />
                    }
                    label="Has Senior"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={!!editData.has_pwd}
                        onChange={handleEditToggle('has_pwd')}
                      />
                    }
                    label="Has PWD"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={!!editData.water_access}
                        onChange={handleEditToggle('water_access')}
                      />
                    }
                    label="Has Safe Water"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={!!editData.electricity_access}
                        onChange={handleEditToggle('electricity_access')}
                      />
                    }
                    label="Has Electricity"
                  />
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleEditClose}>Cancel</Button>
          <Button
            onClick={handleEditSave}
            variant="contained"
            disabled={savingEdit}
          >
            {savingEdit ? 'Saving...' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default HouseholdsPage;
