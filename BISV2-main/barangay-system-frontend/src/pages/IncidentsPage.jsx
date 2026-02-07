// src/pages/IncidentsPage.jsx
import React, { useEffect, useState } from 'react';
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  InputAdornment,
  TablePagination,
  FormControlLabel,
  Switch,
  Divider,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import api from '../api';

const INCIDENT_TYPES = [
  'crime',
  'accident',
  'fire',
  'medical',
  'domestic_violence',
  'theft',
  'dispute',
  'other',
];

const SEVERITY_OPTIONS = ['low', 'medium', 'high', 'critical'];
const STATUS_OPTIONS = ['reported', 'investigating', 'mediated', 'resolved', 'escalated', 'closed'];
const RESOLUTION_METHODS = ['local_mediation', 'police_referral', 'court', 'community_service', 'settlement'];

const today = new Date().toISOString().slice(0, 16);

const initialForm = {
  incident_date: today,
  report_date: today,
  incident_type: 'dispute',
  severity: 'medium',
  location: '',
  zone_purok: '',
  description: '',
  complainant_id: '',
  respondent_id: '',
  reporter_id: '',
  suspect_id: '',
  status: 'reported',
  immediate_action: '',
  assigned_officer_id: '',
  resolution_method: '',
  resolution_date: '',
  police_case_number: '',
  escalated_to_police: false,
  victim_support_needed: '',
  follow_up_needed: false,
  follow_up_date: '',
  witness_count: 0,
  remarks: '',
};

const normalizeBool = (value) => value === true || value === 1 || value === '1';

const IncidentsPage = () => {
  const [residents, setResidents] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [form, setForm] = useState(initialForm);

  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [searchText, setSearchText] = useState('');

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorForm, setErrorForm] = useState('');

  const [editOpen, setEditOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [errorEdit, setErrorEdit] = useState('');

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const fetchResidents = async () => {
    try {
      const res = await api.get('/residents');
      setResidents(res.data);
    } catch (err) {
      console.error(err);
      alert('Error fetching residents');
    }
  };

  const fetchIncidents = async () => {
    try {
      setLoading(true);
      const res = await api.get('/incidents');
      setIncidents(res.data);
    } catch (err) {
      console.error(err);
      alert('Error fetching incidents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResidents();
    fetchIncidents();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleToggle = (name) => (e) => {
    setForm((prev) => ({ ...prev, [name]: e.target.checked }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorForm('');

    if (!form.incident_date || !form.incident_type) {
      setErrorForm('Incident Date and Type are required.');
      return;
    }

    try {
      setSaving(true);
      await api.post('/incidents', form);
      setForm(initialForm);
      await fetchIncidents();
    } catch (err) {
      console.error(err);
      setErrorForm(err.response?.data?.message || 'Error saving incident');
    } finally {
      setSaving(false);
    }
  };

  const residentName = (id) => {
    const r = residents.find((x) => x.id === id);
    if (!r) return '—';
    return `${r.last_name}, ${r.first_name}`;
  };

  const formatDateTime = (value) => {
    if (!value) return '—';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleString('en-PH', {
      dateStyle: 'short',
      timeStyle: 'short',
    });
  };

  const filteredIncidents = incidents.filter((i) => {
    const dateOnly = i.incident_date ? i.incident_date.slice(0, 10) : '';
    const matchFrom = !dateFrom || dateOnly >= dateFrom;
    const matchTo = !dateTo || dateOnly <= dateTo;
    const matchStatus = statusFilter === 'All' || i.status === statusFilter;
    const matchSeverity = severityFilter === 'All' || i.severity === severityFilter;

    const haystack = (
      `${i.case_id || ''} ${i.incident_type || ''} ${i.location || ''} ${residentName(i.complainant_id)}`
    ).toLowerCase();
    const matchSearch = !searchText.trim() || haystack.includes(searchText.trim().toLowerCase());

    return matchFrom && matchTo && matchStatus && matchSeverity && matchSearch;
  });

  const pagedIncidents = filteredIncidents.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleEditClick = (incident) => {
    setErrorEdit('');
    const hydrated = { ...incident };
    ['escalated_to_police', 'follow_up_needed'].forEach((k) => {
      if (k in hydrated) hydrated[k] = normalizeBool(hydrated[k]);
    });
    setEditData(hydrated);
    setEditOpen(true);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditData((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditToggle = (name) => (e) => {
    setEditData((prev) => ({ ...prev, [name]: e.target.checked }));
  };

  const handleEditSave = async () => {
    setErrorEdit('');
    if (!editData.incident_date || !editData.incident_type) {
      setErrorEdit('Incident Date and Type are required.');
      return;
    }

    try {
      setSavingEdit(true);
      await api.put(`/incidents/${editData.id}`, editData);
      setEditOpen(false);
      setEditData(null);
      await fetchIncidents();
    } catch (err) {
      console.error(err);
      setErrorEdit(err.response?.data?.message || 'Error updating incident');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleEditClose = () => {
    setEditOpen(false);
    setEditData(null);
  };

  // Delete
  const handleDeleteClick = (incident) => {
    setDeleteTarget(incident);
    setDeleteOpen(true);
  };

  const handleDeleteCancel = () => {
    setDeleteOpen(false);
    setDeleteTarget(null);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await api.delete(`/incidents/${deleteTarget.id}`);
      setDeleteOpen(false);
      setDeleteTarget(null);
      await fetchIncidents();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error deleting incident');
    } finally {
      setDeleting(false);
    }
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
          Incident Reports / Blotter
        </Typography>
      </Box>

      {/* Add Incident Form */}
      <Paper sx={{ p: 3, mb: 3 }} elevation={2}>
        <Typography variant="h6" gutterBottom sx={{ mb: 2 }}>
          Add Incident Report
        </Typography>
        <Box component="form" onSubmit={handleSubmit} noValidate>
          <Grid container spacing={2.5}>
            <Grid item xs={12} sm={6}>
              <TextField
                type="datetime-local"
                label="Incident Date & Time"
                name="incident_date"
                value={form.incident_date}
                onChange={handleChange}
                fullWidth
                required
                size="medium"
                InputLabelProps={{ shrink: true }}
                sx={{ '& .MuiInputBase-input': { fontSize: '1rem', color: '#000' } }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                type="datetime-local"
                label="Report Date & Time"
                name="report_date"
                value={form.report_date}
                onChange={handleChange}
                fullWidth
                size="medium"
                InputLabelProps={{ shrink: true }}
                sx={{ '& .MuiInputBase-input': { fontSize: '1rem', color: '#000' } }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <InputLabel sx={{ fontSize: '1.05rem' }}>Incident Type</InputLabel>
                <Select
                  label="Incident Type"
                  name="incident_type"
                  value={form.incident_type}
                  onChange={handleChange}
                  size="medium"
                  sx={{ fontSize: '1.1rem', color: '#000' }}
                  MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                >
                  {INCIDENT_TYPES.map((type) => (
                    <MenuItem key={type} value={type} sx={{ fontSize: '1rem' }}>
                      {type}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel sx={{ fontSize: '1.05rem' }}>Severity</InputLabel>
                <Select
                  label="Severity"
                  name="severity"
                  value={form.severity}
                  onChange={handleChange}
                  size="medium"
                  sx={{ fontSize: '1.1rem', color: '#000' }}
                  MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                >
                  {SEVERITY_OPTIONS.map((s) => (
                    <MenuItem key={s} value={s} sx={{ fontSize: '1rem' }}>
                      {s}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Location"
                name="location"
                value={form.location}
                onChange={handleChange}
                fullWidth
                size="medium"
                sx={{ '& .MuiInputBase-input': { fontSize: '1rem', color: '#000' } }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Zone / Purok"
                name="zone_purok"
                value={form.zone_purok}
                onChange={handleChange}
                fullWidth
                size="medium"
                sx={{ '& .MuiInputBase-input': { fontSize: '1rem', color: '#000' } }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel sx={{ fontSize: '1.05rem' }}>Complainant / Reporter</InputLabel>
                <Select
                  label="Complainant / Reporter"
                  name="complainant_id"
                  value={form.complainant_id}
                  onChange={handleChange}
                  size="medium"
                  sx={{ fontSize: '1.1rem', color: '#000' }}
                  MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                >
                  <MenuItem value="" sx={{ fontSize: '1rem' }}>
                    <em>None</em>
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
                <InputLabel sx={{ fontSize: '1.05rem' }}>Respondent / Accused</InputLabel>
                <Select
                  label="Respondent / Accused"
                  name="respondent_id"
                  value={form.respondent_id}
                  onChange={handleChange}
                  size="medium"
                  sx={{ fontSize: '1.1rem', color: '#000' }}
                  MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                >
                  <MenuItem value="" sx={{ fontSize: '1rem' }}>
                    <em>None</em>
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
                <InputLabel sx={{ fontSize: '1.05rem' }}>Suspect (if different)</InputLabel>
                <Select
                  label="Suspect (if different)"
                  name="suspect_id"
                  value={form.suspect_id}
                  onChange={handleChange}
                  size="medium"
                  sx={{ fontSize: '1.1rem', color: '#000' }}
                  MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                >
                  <MenuItem value="" sx={{ fontSize: '1rem' }}>
                    <em>None</em>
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
                  value={form.status}
                  onChange={handleChange}
                  size="medium"
                  sx={{ fontSize: '1.1rem', color: '#000' }}
                  MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                >
                  {STATUS_OPTIONS.map((s) => (
                    <MenuItem key={s} value={s} sx={{ fontSize: '1rem' }}>
                      {s}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Description of Incident"
                name="description"
                value={form.description}
                onChange={handleChange}
                fullWidth
                multiline
                minRows={3}
                size="medium"
                sx={{ '& .MuiInputBase-input': { fontSize: '1rem', color: '#000' } }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Immediate Action Taken"
                name="immediate_action"
                value={form.immediate_action}
                onChange={handleChange}
                fullWidth
                multiline
                minRows={2}
                size="medium"
                sx={{ '& .MuiInputBase-input': { fontSize: '1rem', color: '#000' } }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                type="number"
                label="Number of Witnesses"
                name="witness_count"
                value={form.witness_count}
                onChange={handleChange}
                fullWidth
                size="medium"
                sx={{ '& .MuiInputBase-input': { fontSize: '1rem', color: '#000' } }}
                inputProps={{ min: 0 }}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel sx={{ fontSize: '1.05rem' }}>Resolution Method</InputLabel>
                <Select
                  label="Resolution Method"
                  name="resolution_method"
                  value={form.resolution_method}
                  onChange={handleChange}
                  size="medium"
                  sx={{ fontSize: '1.1rem', color: '#000' }}
                  MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                >
                  <MenuItem value="" sx={{ fontSize: '1rem' }}>
                    <em>Not set</em>
                  </MenuItem>
                  {RESOLUTION_METHODS.map((m) => (
                    <MenuItem key={m} value={m} sx={{ fontSize: '1rem' }}>
                      {m}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                type="datetime-local"
                label="Resolution Date"
                name="resolution_date"
                value={form.resolution_date}
                onChange={handleChange}
                fullWidth
                size="medium"
                InputLabelProps={{ shrink: true }}
                sx={{ '& .MuiInputBase-input': { fontSize: '1rem', color: '#000' } }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Police Case Number"
                name="police_case_number"
                value={form.police_case_number}
                onChange={handleChange}
                fullWidth
                size="medium"
                sx={{ '& .MuiInputBase-input': { fontSize: '1rem', color: '#000' } }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={form.escalated_to_police}
                    onChange={handleToggle('escalated_to_police')}
                  />
                }
                label="Escalated to Police"
                sx={{ fontWeight: 500 }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={form.follow_up_needed}
                    onChange={handleToggle('follow_up_needed')}
                  />
                }
                label="Follow-up Needed"
                sx={{ fontWeight: 500 }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                type="datetime-local"
                label="Follow-up Date"
                name="follow_up_date"
                value={form.follow_up_date}
                onChange={handleChange}
                fullWidth
                size="medium"
                InputLabelProps={{ shrink: true }}
                sx={{ '& .MuiInputBase-input': { fontSize: '1rem', color: '#000' } }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Victim Support Needed"
                name="victim_support_needed"
                value={form.victim_support_needed}
                onChange={handleChange}
                fullWidth
                size="medium"
                placeholder="medical, counseling, legal, etc."
                sx={{ '& .MuiInputBase-input': { fontSize: '1rem', color: '#000' } }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Remarks / Notes"
                name="remarks"
                value={form.remarks}
                onChange={handleChange}
                fullWidth
                multiline
                minRows={2}
                size="medium"
                sx={{ '& .MuiInputBase-input': { fontSize: '1rem', color: '#000' } }}
              />
            </Grid>
            {errorForm && (
              <Grid item xs={12}>
                <Typography color="error" variant="body2">
                  {errorForm}
                </Typography>
              </Grid>
            )}
            <Grid item xs={12}>
              <Button type="submit" variant="contained" size="large" disabled={saving} sx={{ py: 1.2, fontSize: '1rem' }}>
                {saving ? 'Saving...' : 'Save Incident Report'}
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Paper>

      {/* Incident List */}
      <Paper sx={{ p: 3 }} elevation={2}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 2, alignItems: 'center' }}>
          <Typography variant="h6">Incident List</Typography>
          <TextField
            type="date"
            size="small"
            label="From"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            type="date"
            size="small"
            label="To"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Status</InputLabel>
            <Select
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <MenuItem value="All">All</MenuItem>
              {STATUS_OPTIONS.map((s) => (
                <MenuItem key={s} value={s}>
                  {s}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Severity</InputLabel>
            <Select
              label="Severity"
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
            >
              <MenuItem value="All">All</MenuItem>
              {SEVERITY_OPTIONS.map((s) => (
                <MenuItem key={s} value={s}>
                  {s}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            size="small"
            label="Search (case / type / location)"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            sx={{ minWidth: 260 }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
        </Box>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                <TableCell sx={{ fontWeight: 600 }}>Case ID</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Date/Time</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Severity</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Location</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Complainant</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                <TableCell align="center" sx={{ fontWeight: 600 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {pagedIncidents.map((i) => (
                <TableRow key={i.id} hover>
                  <TableCell sx={{ fontSize: '0.95rem' }}>{i.case_id || '—'}</TableCell>
                  <TableCell sx={{ fontSize: '0.95rem' }}>{formatDateTime(i.incident_date)}</TableCell>
                  <TableCell sx={{ fontSize: '0.95rem' }}>{i.incident_type}</TableCell>
                  <TableCell sx={{ fontSize: '0.95rem' }}>
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      backgroundColor: i.severity === 'critical' ? '#f44336' : i.severity === 'high' ? '#ff9800' : i.severity === 'medium' ? '#ffc107' : '#4caf50',
                      color: '#fff',
                      fontSize: '0.85rem'
                    }}>
                      {i.severity || '—'}
                    </span>
                  </TableCell>
                  <TableCell sx={{ fontSize: '0.95rem' }}>{i.location || '—'}</TableCell>
                  <TableCell sx={{ fontSize: '0.95rem' }}>{residentName(i.complainant_id)}</TableCell>
                  <TableCell sx={{ fontSize: '0.95rem' }}>{i.status || '—'}</TableCell>
                  <TableCell align="center">
                    <IconButton size="small" onClick={() => handleEditClick(i)} sx={{ mr: 1 }}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => handleDeleteClick(i)}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
              {pagedIncidents.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 3 }}>
                    No incidents found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={filteredIncidents.length}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[5, 10, 25]}
        />
      </Paper>

      {/* Edit Incident Dialog */}
      <Dialog open={editOpen} onClose={handleEditClose} maxWidth="md" fullWidth>
        <DialogTitle>Edit Incident Report</DialogTitle>
        <DialogContent dividers>
          {editData && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <TextField
                  type="datetime-local"
                  label="Incident Date & Time"
                  name="incident_date"
                  value={editData.incident_date || ''}
                  onChange={handleEditChange}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  size="medium"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  type="datetime-local"
                  label="Report Date & Time"
                  name="report_date"
                  value={editData.report_date || ''}
                  onChange={handleEditChange}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  size="medium"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Incident Type</InputLabel>
                  <Select
                    label="Incident Type"
                    name="incident_type"
                    value={editData.incident_type || ''}
                    onChange={handleEditChange}
                    size="medium"
                    MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                  >
                    {INCIDENT_TYPES.map((type) => (
                      <MenuItem key={type} value={type}>
                        {type}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Severity</InputLabel>
                  <Select
                    label="Severity"
                    name="severity"
                    value={editData.severity || ''}
                    onChange={handleEditChange}
                    size="medium"
                    MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                  >
                    {SEVERITY_OPTIONS.map((s) => (
                      <MenuItem key={s} value={s}>
                        {s}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Location"
                  name="location"
                  value={editData.location || ''}
                  onChange={handleEditChange}
                  fullWidth
                  size="medium"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Zone / Purok"
                  name="zone_purok"
                  value={editData.zone_purok || ''}
                  onChange={handleEditChange}
                  fullWidth
                  size="medium"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Complainant</InputLabel>
                  <Select
                    label="Complainant"
                    name="complainant_id"
                    value={editData.complainant_id || ''}
                    onChange={handleEditChange}
                    size="medium"
                    MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                  >
                    <MenuItem value=""><em>None</em></MenuItem>
                    {residents.map((r) => (
                      <MenuItem key={r.id} value={r.id}>
                        {r.last_name}, {r.first_name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Respondent</InputLabel>
                  <Select
                    label="Respondent"
                    name="respondent_id"
                    value={editData.respondent_id || ''}
                    onChange={handleEditChange}
                    size="medium"
                    MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                  >
                    <MenuItem value=""><em>None</em></MenuItem>
                    {residents.map((r) => (
                      <MenuItem key={r.id} value={r.id}>
                        {r.last_name}, {r.first_name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Suspect</InputLabel>
                  <Select
                    label="Suspect"
                    name="suspect_id"
                    value={editData.suspect_id || ''}
                    onChange={handleEditChange}
                    size="medium"
                    MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                  >
                    <MenuItem value=""><em>None</em></MenuItem>
                    {residents.map((r) => (
                      <MenuItem key={r.id} value={r.id}>
                        {r.last_name}, {r.first_name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    label="Status"
                    name="status"
                    value={editData.status || ''}
                    onChange={handleEditChange}
                    size="medium"
                    MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <MenuItem key={s} value={s}>
                        {s}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Description"
                  name="description"
                  value={editData.description || ''}
                  onChange={handleEditChange}
                  fullWidth
                  multiline
                  minRows={2}
                  size="medium"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Immediate Action Taken"
                  name="immediate_action"
                  value={editData.immediate_action || ''}
                  onChange={handleEditChange}
                  fullWidth
                  multiline
                  minRows={2}
                  size="medium"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  type="number"
                  label="Witness Count"
                  name="witness_count"
                  value={editData.witness_count || 0}
                  onChange={handleEditChange}
                  fullWidth
                  size="medium"
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Resolution Method</InputLabel>
                  <Select
                    label="Resolution Method"
                    name="resolution_method"
                    value={editData.resolution_method || ''}
                    onChange={handleEditChange}
                    size="medium"
                    MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                  >
                    <MenuItem value=""><em>Not set</em></MenuItem>
                    {RESOLUTION_METHODS.map((m) => (
                      <MenuItem key={m} value={m}>
                        {m}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  type="datetime-local"
                  label="Resolution Date"
                  name="resolution_date"
                  value={editData.resolution_date || ''}
                  onChange={handleEditChange}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  size="medium"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Police Case Number"
                  name="police_case_number"
                  value={editData.police_case_number || ''}
                  onChange={handleEditChange}
                  fullWidth
                  size="medium"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={!!editData.escalated_to_police}
                      onChange={handleEditToggle('escalated_to_police')}
                    />
                  }
                  label="Escalated to Police"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={!!editData.follow_up_needed}
                      onChange={handleEditToggle('follow_up_needed')}
                    />
                  }
                  label="Follow-up Needed"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  type="datetime-local"
                  label="Follow-up Date"
                  name="follow_up_date"
                  value={editData.follow_up_date || ''}
                  onChange={handleEditChange}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  size="medium"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Victim Support"
                  name="victim_support_needed"
                  value={editData.victim_support_needed || ''}
                  onChange={handleEditChange}
                  fullWidth
                  size="medium"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Remarks"
                  name="remarks"
                  value={editData.remarks || ''}
                  onChange={handleEditChange}
                  fullWidth
                  multiline
                  minRows={2}
                  size="medium"
                />
              </Grid>
              {errorEdit && (
                <Grid item xs={12}>
                  <Typography color="error" variant="body2">
                    {errorEdit}
                  </Typography>
                </Grid>
              )}
            </Grid>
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

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteOpen} onClose={handleDeleteCancel}>
        <DialogTitle>Delete Incident</DialogTitle>
        <DialogContent dividers>
          <Typography>
            Are you sure you want to delete incident <strong>#{deleteTarget?.id}</strong> (
            {deleteTarget?.case_id})?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel}>Cancel</Button>
          <Button
            color="error"
            variant="contained"
            onClick={handleDeleteConfirm}
            disabled={deleting}
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default IncidentsPage;
