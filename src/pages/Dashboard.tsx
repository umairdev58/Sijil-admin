import { useEffect, useState } from 'react'
import {
  Apartment,
  Group,
  PauseCircleOutlined,
  Security,
} from '@mui/icons-material'
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { getApiError, getDashboardStats } from '../services/api'
import type { DashboardStats } from '../types'

export default function Dashboard() {
  const navigate = useNavigate()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getDashboardStats()
      .then(setStats)
      .catch((err) => setError(getApiError(err, 'Unable to load dashboard.')))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <Box className="route-loader" sx={{ minHeight: 320 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (error || !stats) {
    return <Alert severity="error">{error || 'No dashboard data.'}</Alert>
  }

  const cards = [
    { label: 'Organizations', value: stats.totals.organizations, icon: <Apartment /> },
    { label: 'Active tenants', value: stats.totals.activeOrganizations, icon: <Apartment /> },
    { label: 'Suspended', value: stats.totals.suspendedOrganizations, icon: <PauseCircleOutlined /> },
    { label: 'Tenant users', value: stats.totals.users, icon: <Group /> },
    { label: 'Active users', value: stats.totals.activeUsers, icon: <Group /> },
    { label: 'Superadmins', value: stats.totals.superadmins, icon: <Security /> },
  ]

  return (
    <Box>
      <Box className="page-heading">
        <Box>
          <Typography variant="overline">Platform overview</Typography>
          <Typography component="h1" variant="h3">Dashboard</Typography>
          <Typography color="text.secondary">
            Live counts across organizations, seats, and platform operators.
          </Typography>
        </Box>
      </Box>

      <Box className="stat-grid">
        {cards.map((card) => (
          <Box key={card.label} className="stat-card">
            <Box className="stat-icon">{card.icon}</Box>
            <Typography variant="overline">{card.label}</Typography>
            <Typography variant="h3">{card.value}</Typography>
          </Box>
        ))}
      </Box>

      <Box className="split-panels">
        <Box>
          <Typography variant="h5" sx={{ mb: 2 }}>Recent organizations</Typography>
          <TableContainer className="organization-table">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Plan</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {stats.recentOrganizations.map((org) => (
                  <TableRow
                    key={org._id}
                    hover
                    sx={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/organizations/${org._id}`)}
                  >
                    <TableCell>
                      <Typography sx={{ fontWeight: 700 }}>{org.name}</Typography>
                      <Typography variant="caption" color="text.secondary">/{org.slug}</Typography>
                    </TableCell>
                    <TableCell>{org.plan || 'standard'}</TableCell>
                    <TableCell>
                      <Chip size="small" label={org.status} color={org.status === 'active' ? 'success' : 'default'} variant="outlined" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>

        <Box>
          <Typography variant="h5" sx={{ mb: 2 }}>Recent users</Typography>
          <TableContainer className="organization-table">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>User</TableCell>
                  <TableCell>Organization</TableCell>
                  <TableCell>Role</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {stats.recentUsers.map((user) => (
                  <TableRow key={user._id}>
                    <TableCell>
                      <Typography sx={{ fontWeight: 700 }}>{user.name}</Typography>
                      <Typography variant="caption" color="text.secondary">{user.email}</Typography>
                    </TableCell>
                    <TableCell>{user.organizationId?.name || '—'}</TableCell>
                    <TableCell>{user.role}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </Box>

      <Box sx={{ mt: 4 }}>
        <Typography variant="h5" sx={{ mb: 2 }}>Plans</Typography>
        <Box className="plan-chips">
          {Object.entries(stats.planBreakdown).map(([plan, count]) => (
            <Chip key={plan} label={`${plan}: ${count}`} color="primary" variant="outlined" />
          ))}
          {Object.keys(stats.planBreakdown).length === 0 && (
            <Typography color="text.secondary">No plan data yet.</Typography>
          )}
        </Box>
      </Box>
    </Box>
  )
}
