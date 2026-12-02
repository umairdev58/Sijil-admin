import { useEffect, useState } from 'react'
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Pagination,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'
import { getApiError, listAuditLogs } from '../services/api'
import type { AuditLog } from '../types'

export default function AuditLogs() {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')
  const [resourceType, setResourceType] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    listAuditLogs({ page, limit: 20, search, resourceType })
      .then((response) => {
        if (!active) return
        setLogs(response.data)
        setTotal(response.pagination.total)
      })
      .catch((err) => {
        if (active) setError(getApiError(err, 'Unable to load audit logs.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [page, search, resourceType])

  const totalPages = Math.max(1, Math.ceil(total / 20))

  return (
    <Box>
      <Box className="page-heading">
        <Box>
          <Typography variant="overline">Security</Typography>
          <Typography component="h1" variant="h3">Audit log</Typography>
          <Typography color="text.secondary">
            Platform actions performed by superadmins.
          </Typography>
        </Box>
      </Box>

      <Box className="toolbar">
        <TextField
          size="small"
          className="search-field"
          placeholder="Search actor, action, resource"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
        />
        <FormControl size="small" className="status-filter">
          <InputLabel>Resource</InputLabel>
          <Select
            label="Resource"
            value={resourceType}
            onChange={(e) => {
              setResourceType(e.target.value)
              setPage(1)
            }}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="organization">Organization</MenuItem>
            <MenuItem value="user">User</MenuItem>
            <MenuItem value="superadmin">Superadmin</MenuItem>
            <MenuItem value="auth">Auth</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TableContainer className="organization-table">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>When</TableCell>
              <TableCell>Actor</TableCell>
              <TableCell>Action</TableCell>
              <TableCell>Resource</TableCell>
              <TableCell>Organization</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} align="center" className="table-state">
                  <CircularProgress size={28} />
                </TableCell>
              </TableRow>
            ) : logs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center" className="table-state">
                  No audit events yet.
                </TableCell>
              </TableRow>
            ) : (
              logs.map((log) => (
                <TableRow key={log._id}>
                  <TableCell>
                    {new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(log.createdAt))}
                  </TableCell>
                  <TableCell>
                    <Typography sx={{ fontWeight: 700 }}>{log.actorEmail || '—'}</Typography>
                    <Typography variant="caption" color="text.secondary">{log.actorRole}</Typography>
                  </TableCell>
                  <TableCell><Chip size="small" label={log.action} variant="outlined" /></TableCell>
                  <TableCell>
                    <Typography variant="body2">{log.resourceType}</Typography>
                    <Typography variant="caption" color="text.secondary">{log.resourceId || '—'}</Typography>
                  </TableCell>
                  <TableCell>{log.organizationId?.name || '—'}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {totalPages > 1 && (
        <Box className="pagination-row">
          <Pagination count={totalPages} page={page} onChange={(_, next) => setPage(next)} />
        </Box>
      )}
    </Box>
  )
}
