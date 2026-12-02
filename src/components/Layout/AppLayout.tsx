import {
  Apartment,
  DashboardOutlined,
  History,
  ManageAccounts,
  Security,
} from '@mui/icons-material'
import { Box, Button, Typography } from '@mui/material'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

const navItems = [
  { to: '/', label: 'Dashboard', icon: <DashboardOutlined fontSize="small" />, end: true },
  { to: '/organizations', label: 'Organizations', icon: <Apartment fontSize="small" /> },
  { to: '/audit-logs', label: 'Audit log', icon: <History fontSize="small" /> },
  { to: '/superadmins', label: 'Superadmins', icon: <Security fontSize="small" /> },
  { to: '/account', label: 'Account', icon: <ManageAccounts fontSize="small" /> },
]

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
          <Button color="inherit" onClick={logout}>
            Sign out
          </Button>
        </Box>
      </Box>

      <Box className="app-body">
        <Box component="nav" className="side-nav" aria-label="Admin navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-item${isActive ? ' nav-item-active' : ''}`}
            >
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </Box>
        <Box component="main" className="page-content">
          <Outlet />
        </Box>
      </Box>
    </Box>
  )
}
