import { Logout, Apartment } from '@mui/icons-material'
import { Box, Button, Typography } from '@mui/material'
import { Outlet } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export default function AppLayout() {
  const { user, logout } = useAuth()

  return (
    <Box className="app-shell">
      <Box component="header" className="app-header">
        <Box className="app-identity">
          <Typography className="app-wordmark">Sijil</Typography>
          <Typography variant="caption">Platform administration</Typography>
        </Box>
        <Box className="account-actions">
          <Box>
            <Typography sx={{ fontWeight: 700 }}>{user?.name}</Typography>
            <Typography variant="caption" color="text.secondary">{user?.email}</Typography>
          </Box>
          <Button color="inherit" startIcon={<Logout />} onClick={logout}>
            Sign out
          </Button>
        </Box>
      </Box>

      <Box className="app-body">
        <Box component="nav" className="side-nav" aria-label="Admin navigation">
          <Box className="nav-item nav-item-active">
            <Apartment fontSize="small" />
            Organizations
          </Box>
        </Box>
        <Box component="main" className="page-content">
          <Outlet />
        </Box>
      </Box>
    </Box>
  )
}
