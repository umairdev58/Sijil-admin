import { useEffect, useState, type FormEvent } from 'react'
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'
import { useAuth } from '../contexts/AuthContext'
import {
  createSuperadmin,
  getApiError,
  listSuperadmins,
  setSuperadminActive,
} from '../services/api'
import type { Superadmin } from '../types'

export default function Superadmins() {
  const { user } = useAuth()
  const [rows, setRows] = useState<Superadmin[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [open, setOpen] = useState(false)
  const [acting, setActing] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })

  async function reload() {
    setRows(await listSuperadmins())
  }

  useEffect(() => {
    reload()
      .catch((err) => setError(getApiError(err, 'Unable to load superadmins.')))
      .finally(() => setLoading(false))
  }, [])

  async function handleCreate(event: FormEvent) {
    event.preventDefault()
    setActing(true)
    try {
      await createSuperadmin(form)
      setOpen(false)
      setForm({ name: '', email: '', password: '' })
      setMessage('Superadmin created.')
      await reload()
    } catch (err) {
      setError(getApiError(err, 'Unable to create superadmin.'))
    } finally {
      setActing(false)
    }
  }

  async function toggleActive(row: Superadmin) {
    const id = row.id || row._id
    if (!id) return
    setActing(true)
    try {
      await setSuperadminActive(id, !(row.isActive !== false))
      setMessage(row.isActive === false ? 'Superadmin activated.' : 'Superadmin deactivated.')
      await reload()
    } catch (err) {
      setError(getApiError(err, 'Unable to update superadmin.'))
    } finally {
      setActing(false)
    }
  }

  return (
    <Box>
      <Box className="page-heading">
        <Box>
          <Typography variant="overline">Platform access</Typography>
          <Typography component="h1" variant="h3">Superadmins</Typography>
          <Typography color="text.secondary">
            People who can manage every organization on Sijil.
          </Typography>
        </Box>
        <Button variant="contained" onClick={() => setOpen(true)}>Invite superadmin</Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

      <TableContainer className="organization-table">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Created</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} align="center" className="table-state">
                  <CircularProgress size={28} />
                </TableCell>
              </TableRow>
            ) : rows.map((row) => {
              const id = row.id || row._id
              const isSelf = id === user?.id
              return (
                <TableRow key={id}>
                  <TableCell>
                    <Typography sx={{ fontWeight: 700 }}>{row.name}{isSelf ? ' (you)' : ''}</Typography>
                  </TableCell>
                  <TableCell>{row.email}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={row.isActive === false ? 'inactive' : 'active'}
                      color={row.isActive === false ? 'default' : 'success'}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    {row.createdAt
                      ? new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(row.createdAt))
                      : '—'}
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      color={row.isActive === false ? 'success' : 'error'}
                      disabled={acting || isSelf}
                      onClick={() => toggleActive(row)}
                    >
                      {row.isActive === false ? 'Activate' : 'Deactivate'}
                    </Button>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <Box component="form" onSubmit={handleCreate}>
          <DialogTitle>Invite superadmin</DialogTitle>
          <DialogContent sx={{ display: 'grid', gap: 2, pt: 2 }}>
            <TextField label="Name" required value={form.name} onChange={(e) => setForm((c) => ({ ...c, name: e.target.value }))} />
            <TextField label="Email" type="email" required value={form.email} onChange={(e) => setForm((c) => ({ ...c, email: e.target.value }))} />
            <TextField label="Temporary password" type="password" required value={form.password} onChange={(e) => setForm((c) => ({ ...c, password: e.target.value }))} slotProps={{ htmlInput: { minLength: 6 } }} />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={acting}>Create</Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Snackbar open={Boolean(message)} autoHideDuration={4000} onClose={() => setMessage('')}>
        <Alert severity="success" variant="filled" onClose={() => setMessage('')}>{message}</Alert>
      </Snackbar>
    </Box>
  )
}
