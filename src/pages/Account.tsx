import { useState, type FormEvent } from 'react'
import {
  Alert,
  Box,
  Button,
  Snackbar,
  TextField,
  Typography,
} from '@mui/material'
import { changePassword, getApiError } from '../services/api'
import { useAuth } from '../contexts/AuthContext'

export default function Account() {
  const { user } = useAuth()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.')
      return
    }
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.')
      return
    }
    setSaving(true)
    try {
      await changePassword(currentPassword, newPassword)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setMessage('Password updated.')
    } catch (err) {
      setError(getApiError(err, 'Unable to change password.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Box>
      <Box className="page-heading">
        <Box>
          <Typography variant="overline">Your account</Typography>
          <Typography component="h1" variant="h3">Profile</Typography>
          <Typography color="text.secondary">
            {user?.name} · {user?.email}
          </Typography>
        </Box>
      </Box>

      <Box component="form" onSubmit={handleSubmit} className="account-card">
        <Typography variant="h5">Change password</Typography>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField
          label="Current password"
          type="password"
          required
          fullWidth
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
        />
        <TextField
          label="New password"
          type="password"
          required
          fullWidth
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          slotProps={{ htmlInput: { minLength: 6 } }}
        />
        <TextField
          label="Confirm new password"
          type="password"
          required
          fullWidth
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />
        <Button type="submit" variant="contained" disabled={saving}>
          {saving ? 'Saving…' : 'Update password'}
        </Button>
      </Box>

      <Snackbar open={Boolean(message)} autoHideDuration={4000} onClose={() => setMessage('')}>
        <Alert severity="success" variant="filled" onClose={() => setMessage('')}>{message}</Alert>
      </Snackbar>
    </Box>
  )
}
