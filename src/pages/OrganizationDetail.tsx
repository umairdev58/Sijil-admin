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
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material'
import { Link as RouterLink, useParams } from 'react-router-dom'
import {
  createOrganizationUser,
  getApiError,
  getOrganization,
  impersonateOrganizationUser,
  listOrganizationUsers,
  resetOrganizationUserPassword,
  setOrganizationStatus,
  setOrganizationUserActive,
  updateOrganization,
} from '../services/api'
import type { Organization, OrganizationPlan, TenantUser, TenantUserRole } from '../types'

export default function OrganizationDetail() {
  const { id = '' } = useParams()
  const [organization, setOrganization] = useState<Organization | null>(null)
  const [users, setUsers] = useState<TenantUser[]>([])
  const [tab, setTab] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [acting, setActing] = useState(false)

  const [userDialogOpen, setUserDialogOpen] = useState(false)
  const [resetTarget, setResetTarget] = useState<TenantUser | null>(null)
  const [newPassword, setNewPassword] = useState('')
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'admin' as TenantUserRole,
    department: '',
    position: '',
  })

  const [brandingForm, setBrandingForm] = useState({
    logoUrl: '',
    primaryColor: '',
    secondaryColor: '',
    accentColor: '',
    invoiceFooter: '',
    plan: 'standard' as OrganizationPlan,
    seatLimit: 25,
  })

  async function reload() {
    const [org, userResponse] = await Promise.all([
      getOrganization(id),
      listOrganizationUsers(id, { limit: 100 }),
    ])
    setOrganization(org)
    setUsers(userResponse.data)
    setBrandingForm({
      logoUrl: org.logoUrl || '',
      primaryColor: org.branding?.primaryColor || '',
      secondaryColor: org.branding?.secondaryColor || '',
      accentColor: org.branding?.accentColor || '',
      invoiceFooter: org.branding?.invoiceFooter || '',
      plan: org.plan || 'standard',
      seatLimit: org.seatLimit || 25,
    })
  }

  useEffect(() => {
    setLoading(true)
    reload()
      .catch((err) => setError(getApiError(err, 'Unable to load organization.')))
      .finally(() => setLoading(false))
  }, [id])

  async function toggleStatus() {
    if (!organization) return
    setActing(true)
    try {
      const next = organization.status === 'active' ? 'suspended' : 'active'
      await setOrganizationStatus(organization._id, next)
      setMessage(`Organization ${next === 'active' ? 'reactivated' : 'suspended'}.`)
      await reload()
    } catch (err) {
      setError(getApiError(err, 'Unable to update status.'))
    } finally {
      setActing(false)
    }
  }

  async function saveBranding(event: FormEvent) {
    event.preventDefault()
    if (!organization) return
    setActing(true)
    try {
      await updateOrganization(organization._id, {
        logoUrl: brandingForm.logoUrl,
        plan: brandingForm.plan,
        seatLimit: brandingForm.seatLimit,
        branding: {
          primaryColor: brandingForm.primaryColor,
          secondaryColor: brandingForm.secondaryColor,
          accentColor: brandingForm.accentColor,
          invoiceFooter: brandingForm.invoiceFooter,
        },
      })
      setMessage('Branding and plan settings saved.')
      await reload()
    } catch (err) {
      setError(getApiError(err, 'Unable to save branding.'))
    } finally {
      setActing(false)
    }
  }

  async function createUser(event: FormEvent) {
    event.preventDefault()
    setActing(true)
    try {
      await createOrganizationUser(id, userForm)
      setUserDialogOpen(false)
      setUserForm({ name: '', email: '', password: '', role: 'admin', department: '', position: '' })
      setMessage('User created.')
      await reload()
    } catch (err) {
      setError(getApiError(err, 'Unable to create user.'))
    } finally {
      setActing(false)
    }
  }

  async function toggleUser(user: TenantUser) {
    setActing(true)
    try {
      await setOrganizationUserActive(id, user._id || user.id, !user.isActive)
      setMessage(user.isActive ? 'User deactivated.' : 'User activated.')
      await reload()
    } catch (err) {
      setError(getApiError(err, 'Unable to update user.'))
    } finally {
      setActing(false)
    }
  }

  async function confirmReset(event: FormEvent) {
    event.preventDefault()
    if (!resetTarget) return
    setActing(true)
    try {
      await resetOrganizationUserPassword(id, resetTarget._id || resetTarget.id, newPassword)
      setResetTarget(null)
      setNewPassword('')
      setMessage('Password reset.')
    } catch (err) {
      setError(getApiError(err, 'Unable to reset password.'))
    } finally {
      setActing(false)
    }
  }

  async function impersonate(user: TenantUser) {
    setActing(true)
    try {
      const result = await impersonateOrganizationUser(id, user._id || user.id)
      setMessage(`Opening tenant app as ${user.email}…`)
      window.open(result.redirectUrl, '_blank', 'noopener,noreferrer')
    } catch (err) {
      setError(getApiError(err, 'Unable to start impersonation.'))
    } finally {
      setActing(false)
    }
  }

  if (loading) {
    return (
      <Box className="route-loader" sx={{ minHeight: 320 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (!organization) {
    return <Alert severity="error">{error || 'Organization not found.'}</Alert>
  }

  return (
    <Box>
      <Box className="page-heading">
        <Box>
          <Typography variant="overline" component={RouterLink} to="/organizations" sx={{ color: 'text.secondary', textDecoration: 'none' }}>
            ← Organizations
          </Typography>
          <Typography component="h1" variant="h3">{organization.name}</Typography>
          <Typography color="text.secondary">/{organization.slug}</Typography>
        </Box>
        <Button
          variant="outlined"
          color={organization.status === 'active' ? 'error' : 'success'}
          disabled={acting}
          onClick={toggleStatus}
        >
          {organization.status === 'active' ? 'Suspend' : 'Reactivate'}
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

      <Box className="detail-meta">
        <Chip label={organization.status} color={organization.status === 'active' ? 'success' : 'default'} />
        <Chip label={`Plan: ${organization.plan || 'standard'}`} variant="outlined" />
        <Chip label={`Seats: ${organization.activeUsers ?? 0}/${organization.seatLimit || 25}`} variant="outlined" />
        <Chip label={`Users: ${organization.users ?? users.length}`} variant="outlined" />
        <Chip label={`Admins: ${organization.admins ?? 0}`} variant="outlined" />
      </Box>

      <Tabs value={tab} onChange={(_, value) => setTab(value)} sx={{ mb: 3 }}>
        <Tab label="Overview" />
        <Tab label="Users" />
        <Tab label="Branding & plan" />
      </Tabs>

      {tab === 0 && (
        <Box className="detail-grid">
          <Box className="detail-card">
            <Typography variant="h6">Profile</Typography>
            <Typography><strong>Legal name:</strong> {organization.legalName || '—'}</Typography>
            <Typography><strong>Trading name:</strong> {organization.tradingName || '—'}</Typography>
            <Typography><strong>TRN:</strong> {organization.trn || '—'}</Typography>
            <Typography><strong>Email:</strong> {organization.email || '—'}</Typography>
            <Typography><strong>Phone:</strong> {organization.phone || '—'}</Typography>
            <Typography><strong>Website:</strong> {organization.website || '—'}</Typography>
            <Typography><strong>Address:</strong> {organization.address || '—'}</Typography>
          </Box>
          <Box className="detail-card">
            <Typography variant="h6">Activity</Typography>
            <Typography><strong>Created:</strong> {new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(organization.createdAt))}</Typography>
            <Typography><strong>Updated:</strong> {new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(organization.updatedAt))}</Typography>
            <Typography><strong>Last activity:</strong> {organization.lastActivity ? new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(organization.lastActivity)) : '—'}</Typography>
            <Typography><strong>Last active user:</strong> {organization.lastActiveUser ? `${organization.lastActiveUser.name} (${organization.lastActiveUser.email})` : '—'}</Typography>
          </Box>
        </Box>
      )}

      {tab === 1 && (
        <Box>
          <Box className="toolbar" sx={{ justifyContent: 'space-between' }}>
            <Typography variant="h6">{users.length} users</Typography>
            <Button variant="contained" onClick={() => setUserDialogOpen(true)}>Add user</Button>
          </Box>
          <TableContainer className="organization-table">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>User</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Last login</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user._id || user.id}>
                    <TableCell>
                      <Typography sx={{ fontWeight: 700 }}>{user.name}</Typography>
                      <Typography variant="caption" color="text.secondary">{user.email}</Typography>
                    </TableCell>
                    <TableCell>{user.role}</TableCell>
                    <TableCell>
                      <Chip size="small" label={user.isActive ? 'active' : 'inactive'} color={user.isActive ? 'success' : 'default'} variant="outlined" />
                    </TableCell>
                    <TableCell>
                      {user.lastLogin
                        ? new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(user.lastLogin))
                        : '—'}
                    </TableCell>
                    <TableCell align="right">
                      <Button size="small" onClick={() => impersonate(user)} disabled={acting || !user.isActive || organization.status !== 'active'}>
                        Impersonate
                      </Button>
                      <Button size="small" onClick={() => setResetTarget(user)}>Reset password</Button>
                      <Button size="small" color={user.isActive ? 'error' : 'success'} onClick={() => toggleUser(user)} disabled={acting}>
                        {user.isActive ? 'Deactivate' : 'Activate'}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {tab === 2 && (
        <Box component="form" onSubmit={saveBranding} className="form-section">
          <Typography variant="h6">Branding & commercial settings</Typography>
          <Box className="form-grid">
            <TextField label="Logo URL" value={brandingForm.logoUrl} onChange={(e) => setBrandingForm((c) => ({ ...c, logoUrl: e.target.value }))} className="span-two" />
            <TextField label="Primary color" value={brandingForm.primaryColor} onChange={(e) => setBrandingForm((c) => ({ ...c, primaryColor: e.target.value }))} placeholder="#0b5f55" />
            <TextField label="Secondary color" value={brandingForm.secondaryColor} onChange={(e) => setBrandingForm((c) => ({ ...c, secondaryColor: e.target.value }))} />
            <TextField label="Accent color" value={brandingForm.accentColor} onChange={(e) => setBrandingForm((c) => ({ ...c, accentColor: e.target.value }))} />
            <FormControl>
              <InputLabel>Plan</InputLabel>
              <Select
                label="Plan"
                value={brandingForm.plan}
                onChange={(e) => setBrandingForm((c) => ({ ...c, plan: e.target.value as OrganizationPlan }))}
              >
                <MenuItem value="free">Free</MenuItem>
                <MenuItem value="standard">Standard</MenuItem>
                <MenuItem value="enterprise">Enterprise</MenuItem>
              </Select>
            </FormControl>
              <TextField
              label="Seat limit"
              type="number"
              value={brandingForm.seatLimit}
              onChange={(e) => setBrandingForm((c) => ({ ...c, seatLimit: Number(e.target.value) }))}
              slotProps={{ htmlInput: { min: 1 } }}
            />
            <TextField
              label="Invoice footer"
              value={brandingForm.invoiceFooter}
              onChange={(e) => setBrandingForm((c) => ({ ...c, invoiceFooter: e.target.value }))}
              multiline
              minRows={3}
              className="span-two"
            />
          </Box>
          <Button type="submit" variant="contained" disabled={acting} sx={{ mt: 2 }}>
            Save settings
          </Button>
        </Box>
      )}

      <Dialog open={userDialogOpen} onClose={() => setUserDialogOpen(false)} fullWidth maxWidth="sm">
        <Box component="form" onSubmit={createUser}>
          <DialogTitle>Add organization user</DialogTitle>
          <DialogContent className="form-grid" sx={{ pt: 2 }}>
            <TextField label="Name" required value={userForm.name} onChange={(e) => setUserForm((c) => ({ ...c, name: e.target.value }))} />
            <TextField label="Email" type="email" required value={userForm.email} onChange={(e) => setUserForm((c) => ({ ...c, email: e.target.value }))} />
            <TextField label="Temporary password" type="password" required value={userForm.password} onChange={(e) => setUserForm((c) => ({ ...c, password: e.target.value }))} slotProps={{ htmlInput: { minLength: 6 } }} />
            <FormControl>
              <InputLabel>Role</InputLabel>
              <Select label="Role" value={userForm.role} onChange={(e) => setUserForm((c) => ({ ...c, role: e.target.value as TenantUserRole }))}>
                <MenuItem value="admin">Admin</MenuItem>
                <MenuItem value="employee">Employee</MenuItem>
              </Select>
            </FormControl>
            <TextField label="Department" value={userForm.department} onChange={(e) => setUserForm((c) => ({ ...c, department: e.target.value }))} />
            <TextField label="Position" value={userForm.position} onChange={(e) => setUserForm((c) => ({ ...c, position: e.target.value }))} />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setUserDialogOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={acting}>Create</Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog open={Boolean(resetTarget)} onClose={() => setResetTarget(null)} fullWidth maxWidth="xs">
        <Box component="form" onSubmit={confirmReset}>
          <DialogTitle>Reset password for {resetTarget?.name}</DialogTitle>
          <DialogContent>
            <TextField
              label="New password"
              type="password"
              required
              fullWidth
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              slotProps={{ htmlInput: { minLength: 6 } }}
              sx={{ mt: 1 }}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setResetTarget(null)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={acting}>Reset</Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Snackbar open={Boolean(message)} autoHideDuration={4000} onClose={() => setMessage('')}>
        <Alert severity="success" variant="filled" onClose={() => setMessage('')}>{message}</Alert>
      </Snackbar>
    </Box>
  )
}
