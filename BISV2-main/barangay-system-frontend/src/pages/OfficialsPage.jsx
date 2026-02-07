import React, { useEffect, useState } from 'react';
import {
  Box,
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  IconButton,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import api from '../api';

const POSITIONS = [
  'Punong Barangay',
  'Barangay Kagawad',
  'Sangguniang Kabataan Chairperson',
  'Barangay Secretary',
  'Barangay Treasurer',
  'Barangay Clerk',
];

const API_ROOT = 'http://localhost:5000'; // for signature images

const emptyForm = {
  id: null,
  full_name: '',
  position: 'Punong Barangay',
  order_no: 0,
  is_captain: false,
  is_secretary: false,
  contact_no: '',
  email: '',
  term_start: '',
  term_end: '',
  status: 'Active',
  office_location: '',
  remarks: '',
};

const OfficialsPage = () => {
  const [officials, setOfficials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [signatureFile, setSignatureFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadOfficials = async () => {
    try {
      setLoading(true);
      const res = await api.get('/officials');
      setOfficials(res.data || []);
    } catch (err) {
      console.error('Error loading officials', err);
      alert('Error loading officials');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOfficials();
  }, []);

  const openAddDialog = () => {
    setForm({
      ...emptyForm,
    });
    setSignatureFile(null);
    setError('');
    setDialogOpen(true);
  };

  const openEditDialog = (off) => {
    setForm({
      id: off.id,
      full_name: off.full_name,
      position: off.position,
      order_no: off.order_no ?? 0,
      is_captain: !!off.is_captain,
      is_secretary: !!off.is_secretary,
      contact_no: off.contact_no || '',
      email: off.email || '',
      term_start: off.term_start || '',
      term_end: off.term_end || '',
      status: off.status || 'Active',
      office_location: off.office_location || '',
      remarks: off.remarks || '',
    });
    setSignatureFile(null);
    setError('');
    setDialogOpen(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox') {
      setForm((prev) => ({ ...prev, [name]: checked }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handlePositionChange = (e) => {
    const value = e.target.value;
    setForm((prev) => ({
      ...prev,
      position: value,
      is_captain: value === 'Punong Barangay' ? true : prev.is_captain,
      is_secretary:
        value === 'Barangay Secretary' ? true : prev.is_secretary,
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setSignatureFile(file);
  };

  const validateForm = () => {
    if (!form.full_name.trim()) return 'Full name is required.';
    if (!form.position.trim()) return 'Position is required.';
    return '';
  };

  const handleSave = async () => {
    const msg = validateForm();
    if (msg) {
      setError(msg);
      return;
    }

    try {
      setSaving(true);
      const fd = new FormData();
      fd.append('full_name', form.full_name);
      fd.append('position', form.position);
      fd.append('order_no', form.order_no || 0);
      fd.append('is_captain', form.is_captain ? '1' : '0');
      fd.append('is_secretary', form.is_secretary ? '1' : '0');
      fd.append('contact_no', form.contact_no || '');
      fd.append('email', form.email || '');
      fd.append('term_start', form.term_start || '');
      fd.append('term_end', form.term_end || '');
      fd.append('status', form.status || 'Active');
      fd.append('office_location', form.office_location || '');
      fd.append('remarks', form.remarks || '');
      if (signatureFile) {
        fd.append('signature', signatureFile);
      }

      if (form.id) {
        await api.put(`/officials/${form.id}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await api.post('/officials', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      setDialogOpen(false);
      await loadOfficials();
    } catch (err) {
      console.error('Error saving official', err);
      setError(err.response?.data?.message || 'Error saving official');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (off) => {
    setToDelete(off);
    setDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!toDelete) return;
    try {
      setDeleting(true);
      await api.delete(`/officials/${toDelete.id}`);
      setDeleteOpen(false);
      setToDelete(null);
      await loadOfficials();
    } catch (err) {
      console.error('Error deleting official', err);
      alert(err.response?.data?.message || 'Error deleting official');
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
          Barangay Officials
        </Typography>
      </Box>

      <Paper sx={{ p: 2, mb: 2 }} elevation={2}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <Typography variant="h6">Officials List</Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              size="small"
              label="Search by name or position"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </Grid>
          <Grid item xs={12} md={2} sx={{ textAlign: { xs: 'left', md: 'right' } }}>
            <Button variant="contained" onClick={openAddDialog}>
              Add Official
            </Button>
          </Grid>
        </Grid>
      </Paper>

      <Paper sx={{ p: 2 }} elevation={2}>
        {loading ? (
          <Typography>Loading officials...</Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Order</TableCell>
                  <TableCell>Full Name</TableCell>
                  <TableCell>Position</TableCell>
                  <TableCell>Captain</TableCell>
                  <TableCell>Secretary</TableCell>
                  <TableCell>Signature</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {officials.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      No officials encoded yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  officials
                    .filter((o) => {
                      const q = query.trim().toLowerCase();
                      if (!q) return true;
                      return (
                        (o.full_name || '').toLowerCase().includes(q) ||
                        (o.position || '').toLowerCase().includes(q)
                      );
                    })
                    .map((o) => (
                    <TableRow key={o.id}>
                      <TableCell>{o.order_no}</TableCell>
                      <TableCell>{o.full_name}</TableCell>
                      <TableCell>{o.position}</TableCell>
                      <TableCell>{o.is_captain ? 'Yes' : ''}</TableCell>
                      <TableCell>{o.is_secretary ? 'Yes' : ''}</TableCell>
                      <TableCell>
                        {o.signature_path ? (
                          <img
                            src={`${API_ROOT}${o.signature_path}`}
                            alt="Signature"
                            style={{ height: 40 }}
                          />
                        ) : (
                          <Typography variant="caption">None</Typography>
                        )}
                      </TableCell>
                      <TableCell align="right">
                        <IconButton
                          size="small"
                          onClick={() => openEditDialog(o)}
                          sx={{ mr: 1 }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteClick(o)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {/* Add/Edit dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {form.id ? 'Edit Official' : 'Add Official'}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                label="Full Name"
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                fullWidth
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                select
                label="Position"
                name="position"
                value={form.position}
                onChange={handlePositionChange}
                fullWidth
                SelectProps={{
                  MenuProps: {
                    PaperProps: { style: { maxHeight: 360 } },
                  },
                }}
              >
                {POSITIONS.map((p) => (
                  <MenuItem key={p} value={p}>
                    {p}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                label="Order No."
                name="order_no"
                type="number"
                value={form.order_no}
                onChange={handleChange}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label="Contact Number"
                name="contact_no"
                value={form.contact_no}
                onChange={handleChange}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label="Email Address"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label="Term Start"
                name="term_start"
                type="date"
                value={form.term_start}
                onChange={handleChange}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label="Term End"
                name="term_end"
                type="date"
                value={form.term_end}
                onChange={handleChange}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                select
                label="Status"
                name="status"
                value={form.status}
                onChange={handleChange}
                fullWidth
              >
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Inactive">Inactive</MenuItem>
                <MenuItem value="Resigned">Resigned</MenuItem>
                <MenuItem value="Term Expired">Term Expired</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label="Office Location"
                name="office_location"
                value={form.office_location}
                onChange={handleChange}
                fullWidth
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Remarks"
                name="remarks"
                value={form.remarks}
                onChange={handleChange}
                fullWidth
                multiline
                rows={2}
              />
            </Grid>
            <Grid item xs={12}>
              <Typography variant="body2" color="text.secondary">
                Punong Barangay and Barangay Secretary flags are used to
                auto-fill Certificates.
              </Typography>
            </Grid>
            <Grid item xs={12}>
              <Button variant="outlined" component="label">
                {signatureFile ? 'Change Signature' : 'Upload Signature'}
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={handleFileChange}
                />
              </Button>
              {signatureFile && (
                <Typography variant="caption" sx={{ ml: 1 }}>
                  {signatureFile.name}
                </Typography>
              )}
            </Grid>
            {error && (
              <Grid item xs={12}>
                <Typography color="error" variant="body2">
                  {error}
                </Typography>
              </Grid>
            )}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete dialog */}
      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)}>
        <DialogTitle>Delete Official</DialogTitle>
        <DialogContent dividers>
          <Typography>
            Delete{' '}
            <strong>{toDelete ? toDelete.full_name : 'this official'}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteOpen(false)}>Cancel</Button>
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

export default OfficialsPage;
