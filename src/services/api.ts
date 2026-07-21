import axios from 'axios'
import type {
  AuthResponse,
  Organization,
  OrganizationFormValues,
  OrganizationListResponse,
  OrganizationStatus,
  Superadmin,
} from '../types'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sijil-admin-token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('sijil-admin-token')
      localStorage.removeItem('sijil-admin-user')
      if (window.location.pathname !== '/login') window.location.assign('/login')
    }
    return Promise.reject(error)
  },
)

export function getApiError(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || error.response?.data?.error || fallback
  }
  return fallback
}

export async function login(email: string, password: string) {
  const { data } = await api.post<AuthResponse>('/auth/login', { email, password })
  return data
}

export async function getCurrentUser() {
  const { data } = await api.get<{ data: Superadmin }>('/auth/me')
  return data.data
}

export async function listOrganizations(params: {
  page: number
  limit: number
  search?: string
  status?: OrganizationStatus | ''
}) {
  const { data } = await api.get<OrganizationListResponse>('/platform/organizations', { params })
  return data
}

function omitEmptyStrings(values: object) {
  return Object.fromEntries(
    Object.entries(values).filter(([, value]) => value !== '' && value !== undefined),
  )
}

export async function createOrganization(values: OrganizationFormValues) {
  const { data } = await api.post<{ organization: Organization }>(
    '/platform/organizations',
    omitEmptyStrings(values),
  )
  return data.organization
}

export async function updateOrganization(id: string, values: Partial<OrganizationFormValues>) {
  const { adminName, adminEmail, adminPassword, ...organizationFields } = values
  void adminName
  void adminEmail
  void adminPassword
  const { data } = await api.patch<{ data: Organization }>(
    `/platform/organizations/${id}`,
    omitEmptyStrings(organizationFields),
  )
  return data.data
}

export async function suspendOrganization(id: string) {
  await api.delete(`/platform/organizations/${id}`)
}

export async function setOrganizationStatus(id: string, status: OrganizationStatus) {
  const { data } = await api.patch<{ data: Organization }>(
    `/platform/organizations/${id}/status`,
    { status },
  )
  return data.data
}
