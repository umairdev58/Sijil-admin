import { useState, type FormEvent } from 'react'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  TextField,
  Typography,
} from '@mui/material'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to="/organizations" replace />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login(email, password)
      navigate('/organizations', { replace: true })
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : 'Unable to sign in.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Box className="login-page">
      <Box className="login-brand" aria-hidden="true">
        <Typography className="brand-kicker">Platform operations</Typography>
        <Typography component="div" className="login-wordmark">Sijil</Typography>
        <Typography component="h1">
          One clear place to manage every organization.
        </Typography>
        <Typography>
          Create tenants, appoint their first administrator, and control access
          without entering business records.
        </Typography>
      </Box>

      <Box component="main" className="login-panel">
        <Box component="form" onSubmit={handleSubmit} className="login-form">
          <Typography variant="overline">Superadmin access</Typography>
          <Typography variant="h4" component="h2">Sign in</Typography>
          <Typography color="text.secondary">
            Use the platform account created by the superadmin seed.
          </Typography>

          {error && <Alert severity="error">{error}</Alert>}

          <TextField
            label="Email address"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
            fullWidth
          />
          <TextField
            label="Password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
            fullWidth
          />
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : undefined}
          >
            {submitting ? 'Signing in' : 'Enter admin panel'}
          </Button>
        </Box>
      </Box>
    </Box>
  )
}
