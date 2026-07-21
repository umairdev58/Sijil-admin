import { Box, CircularProgress, CssBaseline, ThemeProvider, createTheme } from '@mui/material'
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import AppLayout from './components/Layout/AppLayout'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Login from './pages/Login'
import Organizations from './pages/Organizations'

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#0b5f55', dark: '#08483f', contrastText: '#ffffff' },
    secondary: { main: '#cf6a3f' },
    background: { default: '#f3f6f2', paper: '#ffffff' },
    text: { primary: '#14201e', secondary: '#62706c' },
  },
  typography: {
    fontFamily: '"Manrope", sans-serif',
    h1: { fontFamily: '"Newsreader", serif' },
    h2: { fontFamily: '"Newsreader", serif' },
    h3: { fontFamily: '"Newsreader", serif', fontWeight: 600 },
    h4: { fontFamily: '"Newsreader", serif', fontWeight: 600 },
    button: { fontWeight: 750, textTransform: 'none' },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiButton: {
      styleOverrides: { root: { boxShadow: 'none' } },
    },
    MuiDialog: {
      styleOverrides: { paper: { backgroundImage: 'none' } },
    },
  },
})

function RequireSuperadmin() {
  const { user, loading } = useAuth()
  if (loading) {
    return (
      <Box className="route-loader">
        <CircularProgress />
      </Box>
    )
  }
  return user ? <Outlet /> : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<RequireSuperadmin />}>
              <Route element={<AppLayout />}>
                <Route path="/organizations" element={<Organizations />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/organizations" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  )
}
