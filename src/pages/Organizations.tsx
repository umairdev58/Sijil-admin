import { useDeferredValue, useEffect, useState, type FormEvent } from 'react'
import {
  Add,
  CheckCircleOutlined,
  EditOutlined,
  MoreVert,
  PauseCircleOutlined,
  Search,
} from '@mui/icons-material'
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
  IconButton,
  InputAdornment,
  InputLabel,
  Menu,
  MenuItem,
  Pagination,
  Select,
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
import {
  createOrganization,
  getApiError,
  listOrganizations,
  setOrganizationStatus,
  suspendOrganization,
  updateOrganization,
} from '../services/api'
import type {
  Organization,
  OrganizationFormValues,
  OrganizationPlan,
  OrganizationStatus,
} from '../types'
import { Link as RouterLink } from 'react-router-dom'

const EMPTY_FORM: OrganizationFormValues = {
  name: '',
  slug: '',
  legalName: '',
  tradingName: '',
  trn: '',
  address: '',
  phone: '',
  email: '',
  website: '',
  logoUrl: '',
  plan: 'standard',
  seatLimit: 25,
  adminName: '',
  adminEmail: '',
  adminPassword: '',
}

function OrganizationDialog({
  organization,
  open,
  onClose,
  onSaved,
}: {
  organization: Organization | null
  open: boolean
  onClose: () => void
  onSaved: (message: string) => void
}) {
  const [values, setValues] = useState(EMPTY_FORM)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const isEditing = Boolean(organization)

  useEffect(() => {
    if (!open) return
    setError('')
    setValues(
      organization
        ? {
            ...EMPTY_FORM,
            name: organization.name,
            slug: organization.slug,
            legalName: organization.legalName,
            tradingName: organization.tradingName,
            trn: organization.trn,
            address: organization.address,
            phone: organization.phone,
            email: organization.email,
            website: organization.website,
            logoUrl: organization.logoUrl,
            plan: organization.plan || 'standard',
            seatLimit: organization.seatLimit || 25,
          }
        : EMPTY_FORM,
    )
  }, [open, organization])

  function updateField(field: keyof OrganizationFormValues, value: string | number) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      if (organization) {
        const { adminName, adminEmail, adminPassword, seatLimit, ...organizationFields } = values
        void adminName
        void adminEmail
        void adminPassword
        await updateOrganization(organization._id, {
          ...organizationFields,
          seatLimit: Number(seatLimit) || 25,
        })
        onSaved(`${values.name} was updated.`)
      } else {
        await createOrganization(values)
        onSaved(`${values.name} was created.`)
      }
      onClose()
    } catch (nextError) {
      setError(getApiError(nextError, `Unable to ${isEditing ? 'update' : 'create'} organization.`))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onClose={saving ? undefined : onClose} fullWidth maxWidth="md">
      <Box component="form" onSubmit={handleSubmit}>
        <DialogTitle>
          <Typography variant="overline">{isEditing ? 'Organization profile' : 'New tenant'}</Typography>
          <Typography variant="h4">{isEditing ? `Edit ${organization?.name}` : 'Create organization'}</Typography>
        </DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
          <Box className="form-section">
            <Typography variant="h6">Organization</Typography>
            <Box className="form-grid">
              <TextField label="Organization name" value={values.name} onChange={(e) => updateField('name', e.target.value)} required />
              <TextField label="Slug" value={values.slug} onChange={(e) => updateField('slug', e.target.value.toLowerCase())} helperText="Lowercase letters, numbers and hyphens" />
              <TextField label="Legal name" value={values.legalName} onChange={(e) => updateField('legalName', e.target.value)} />
              <TextField label="Trading name" value={values.tradingName} onChange={(e) => updateField('tradingName', e.target.value)} />
              <TextField label="TRN" value={values.trn} onChange={(e) => updateField('trn', e.target.value)} />
              <TextField label="Organization email" type="email" value={values.email} onChange={(e) => updateField('email', e.target.value)} />
              <TextField label="Phone" value={values.phone} onChange={(e) => updateField('phone', e.target.value)} />
              <TextField label="Website" value={values.website} onChange={(e) => updateField('website', e.target.value)} />
              <TextField label="Logo URL" value={values.logoUrl} onChange={(e) => updateField('logoUrl', e.target.value)} className="span-two" />
              <TextField label="Address" value={values.address} onChange={(e) => updateField('address', e.target.value)} multiline minRows={2} className="span-two" />
              <FormControl>
                <InputLabel>Plan</InputLabel>
                <Select
                  label="Plan"
                  value={values.plan}
                  onChange={(e) => updateField('plan', e.target.value as OrganizationPlan)}
                >
                  <MenuItem value="free">Free</MenuItem>
                  <MenuItem value="standard">Standard</MenuItem>
                  <MenuItem value="enterprise">Enterprise</MenuItem>
                </Select>
              </FormControl>
              <TextField
                label="Seat limit"
                type="number"
                value={values.seatLimit}
                onChange={(e) => updateField('seatLimit', Number(e.target.value))}
                slotProps={{ htmlInput: { min: 1 } }}
              />
            </Box>
          </Box>

          {!isEditing && (
            <Box className="form-section">
              <Typography variant="h6">First administrator</Typography>
              <Typography color="text.secondary">
                This account will manage users and records inside the new organization.
              </Typography>
              <Box className="form-grid">
                <TextField label="Administrator name" value={values.adminName} onChange={(e) => updateField('adminName', e.target.value)} required />
                <TextField label="Administrator email" type="email" value={values.adminEmail} onChange={(e) => updateField('adminEmail', e.target.value)} required />
                <TextField label="Temporary password" type="password" value={values.adminPassword} onChange={(e) => updateField('adminPassword', e.target.value)} required slotProps={{ htmlInput: { minLength: 6 } }} />
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? 'Saving…' : isEditing ? 'Save changes' : 'Create organization'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}

export default function Organizations() {
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [search, setSearch] = useState('')
  const deferredSearch = useDeferredValue(search)
  const [status, setStatus] = useState<OrganizationStatus | ''>('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Organization | null>(null)
  const [actionTarget, setActionTarget] = useState<Organization | null>(null)
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)
  const [confirmTarget, setConfirmTarget] = useState<Organization | null>(null)
  const [acting, setActing] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    listOrganizations({ page, limit: 10, search: deferredSearch, status })
      .then((response) => {
        if (!active) return
        setOrganizations(response.data)
        setTotal(response.pagination.total)
      })
      .catch((nextError) => {
        if (active) setError(getApiError(nextError, 'Unable to load organizations.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [page, deferredSearch, status, refreshKey])

  function reload(messageText?: string) {
    if (messageText) setMessage(messageText)
    setRefreshKey((key) => key + 1)
  }

  function openCreate() {
    setEditing(null)
    setDialogOpen(true)
  }

  function openEdit() {
    if (!actionTarget) return
    setEditing(actionTarget)
    setMenuAnchor(null)
    setDialogOpen(true)
  }

  async function reactivate() {
    if (!actionTarget) return
    setActing(true)
    try {
      await setOrganizationStatus(actionTarget._id, 'active')
      reload(`${actionTarget.name} is active again.`)
      setMenuAnchor(null)
    } catch (nextError) {
      setError(getApiError(nextError, 'Unable to reactivate organization.'))
    } finally {
      setActing(false)
    }
  }

  async function confirmSuspend() {
    if (!confirmTarget) return
    setActing(true)
    try {
      await suspendOrganization(confirmTarget._id)
      reload(`${confirmTarget.name} was suspended.`)
      setConfirmTarget(null)
    } catch (nextError) {
      setError(getApiError(nextError, 'Unable to suspend organization.'))
    } finally {
      setActing(false)
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / 10))

  return (
    <Box>
      <Box className="page-heading">
        <Box>
          <Typography variant="overline">Tenant directory</Typography>
          <Typography component="h1" variant="h3">Organizations</Typography>
          <Typography color="text.secondary">
            {total} {total === 1 ? 'organization' : 'organizations'} across the Sijil platform.
          </Typography>
        </Box>
        <Button variant="contained" size="large" startIcon={<Add />} onClick={openCreate}>
          New organization
        </Button>
      </Box>

      <Box className="toolbar">
        <TextField
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
            setPage(1)
          }}
          placeholder="Search by name or slug"
          size="small"
          className="search-field"
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
            },
          }}
        />
        <FormControl size="small" className="status-filter">
          <InputLabel>Status</InputLabel>
          <Select
            value={status}
            label="Status"
            onChange={(event) => {
              setStatus(event.target.value as OrganizationStatus | '')
              setPage(1)
            }}
          >
            <MenuItem value="">All statuses</MenuItem>
            <MenuItem value="active">Active</MenuItem>
            <MenuItem value="suspended">Suspended</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TableContainer className="organization-table">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Organization</TableCell>
              <TableCell>Plan</TableCell>
              <TableCell>Contact</TableCell>
              <TableCell>TRN</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Created</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={7} align="center" className="table-state"><CircularProgress size={28} /></TableCell></TableRow>
            ) : organizations.length === 0 ? (
              <TableRow><TableCell colSpan={7} align="center" className="table-state">No organizations match this view.</TableCell></TableRow>
            ) : organizations.map((organization) => (
              <TableRow key={organization._id} hover>
                <TableCell>
                  <Typography
                    component={RouterLink}
                    to={`/organizations/${organization._id}`}
                    sx={{ fontWeight: 750, color: 'primary.main', textDecoration: 'none' }}
                  >
                    {organization.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>/{organization.slug}</Typography>
                </TableCell>
                <TableCell>{organization.plan || 'standard'}</TableCell>
                <TableCell>
                  <Typography variant="body2">{organization.email || '—'}</Typography>
                  <Typography variant="caption" color="text.secondary">{organization.phone}</Typography>
                </TableCell>
                <TableCell>{organization.trn || '—'}</TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={organization.status}
                    color={organization.status === 'active' ? 'success' : 'default'}
                    variant="outlined"
                  />
                </TableCell>
                <TableCell>{new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(organization.createdAt))}</TableCell>
                <TableCell align="right">
                  <IconButton
                    aria-label={`Actions for ${organization.name}`}
                    onClick={(event) => {
                      setActionTarget(organization)
                      setMenuAnchor(event.currentTarget)
                    }}
                  >
                    <MoreVert />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {totalPages > 1 && (
        <Box className="pagination-row">
          <Pagination count={totalPages} page={page} onChange={(_, nextPage) => setPage(nextPage)} />
        </Box>
      )}

      <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}>
        <MenuItem
          component={RouterLink}
          to={actionTarget ? `/organizations/${actionTarget._id}` : '#'}
          onClick={() => setMenuAnchor(null)}
        >
          Open details
        </MenuItem>
        <MenuItem onClick={openEdit}><EditOutlined fontSize="small" /> Edit details</MenuItem>
        {actionTarget?.status === 'active' ? (
          <MenuItem
            onClick={() => {
              setConfirmTarget(actionTarget)
              setMenuAnchor(null)
            }}
          >
            <PauseCircleOutlined fontSize="small" /> Suspend access
          </MenuItem>
        ) : (
          <MenuItem onClick={reactivate} disabled={acting}>
            <CheckCircleOutlined fontSize="small" /> Reactivate
          </MenuItem>
        )}
      </Menu>

      <OrganizationDialog
        organization={editing}
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSaved={reload}
      />

      <Dialog open={Boolean(confirmTarget)} onClose={acting ? undefined : () => setConfirmTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Suspend {confirmTarget?.name}?</DialogTitle>
        <DialogContent>
          <Typography>
            Its users will no longer be able to sign in. All organization data will remain intact.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmTarget(null)} disabled={acting}>Cancel</Button>
          <Button color="error" variant="contained" onClick={confirmSuspend} disabled={acting}>
            {acting ? 'Suspending…' : 'Suspend organization'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={Boolean(message)} autoHideDuration={4000} onClose={() => setMessage('')}>
        <Alert severity="success" variant="filled" onClose={() => setMessage('')}>{message}</Alert>
      </Snackbar>
    </Box>
  )
}
