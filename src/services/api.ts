import axios from 'axios'
import type {
  AuditLog,
  AuthResponse,
  DashboardStats,
  ImpersonationResponse,
  Organization,
  OrganizationFormValues,
  OrganizationListResponse,
  OrganizationStatus,
  Superadmin,
  TenantUser,
  TenantUserRole,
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

function omitEmptyStrings(values: object) {
  return Object.fromEntries(
    Object.entries(values).filter(([, value]) => value !== '' && value !== undefined),
  )
}

export async function login(email: string, password: string) {
  const { data } = await api.post<AuthResponse>('/auth/login', { email, password })
  return data
}

export async function getCurrentUser() {
  const { data } = await api.get<{ data: Superadmin }>('/auth/me')
  return data.data
}

export async function changePassword(currentPassword: string, newPassword: string) {
  const { data } = await api.post<{ success: boolean; message: string }>('/auth/change-password', {
    currentPassword,
    newPassword,
  })
  return data
}

export async function getDashboardStats() {
  const { data } = await api.get<{ data: DashboardStats }>('/platform/stats')
  return data.data
}

export async function listOrganizations(params: {
  page: number
  limit: number
  search?: string
  status?: OrganizationStatus | ''
  plan?: string
}) {
  const { data } = await api.get<OrganizationListResponse>('/platform/organizations', { params })
  return data
}

export async function getOrganization(id: string) {
  const { data } = await api.get<{ data: Organization }>(`/platform/organizations/${id}`)
  return data.data
}

export async function createOrganization(values: OrganizationFormValues) {
  const payload = {
    ...omitEmptyStrings(values),
    seatLimit: Number(values.seatLimit) || 25,
  }
  const { data } = await api.post<{ organization: Organization }>(
    '/platform/organizations',
    payload,
  )
  return data.organization
}

export async function updateOrganization(id: string, values: Partial<OrganizationFormValues> & {
  branding?: Organization['branding']
  logoUrl?: string
  plan?: string
  seatLimit?: number
}) {
  const { adminName, adminEmail, adminPassword, ...organizationFields } = values as OrganizationFormValues & {
    branding?: Organization['branding']
  }
  void adminName
  void adminEmail
  void adminPassword
  const payload = omitEmptyStrings({
    ...organizationFields,
    ...(values.seatLimit !== undefined ? { seatLimit: Number(values.seatLimit) } : {}),
    ...(values.branding !== undefined ? { branding: values.branding } : {}),
  })
  const { data } = await api.patch<{ data: Organization }>(
    `/platform/organizations/${id}`,
    payload,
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

export async function listOrganizationUsers(
  orgId: string,
  params: { page?: number; limit?: number; search?: string; role?: string; status?: string } = {},
) {
  const { data } = await api.get<{
    data: TenantUser[]
    pagination: { page: number; limit: number; total: number }
  }>(`/platform/organizations/${orgId}/users`, { params })
  return data
}

export async function createOrganizationUser(
  orgId: string,
  values: {
    name: string
    email: string
    password: string
    role?: TenantUserRole
    department?: string
    position?: string
  },
) {
  const { data } = await api.post<{ data: TenantUser }>(
    `/platform/organizations/${orgId}/users`,
    values,
  )
  return data.data
}

export async function updateOrganizationUser(
  orgId: string,
  userId: string,
  values: Partial<Pick<TenantUser, 'name' | 'email' | 'department' | 'position' | 'role' | 'isActive'>>,
) {
  const { data } = await api.patch<{ data: TenantUser }>(
    `/platform/organizations/${orgId}/users/${userId}`,
    values,
  )
  return data.data
}

export async function setOrganizationUserActive(orgId: string, userId: string, isActive: boolean) {
  const { data } = await api.patch<{ data: TenantUser }>(
    `/platform/organizations/${orgId}/users/${userId}/status`,
    { isActive },
  )
  return data.data
}

export async function resetOrganizationUserPassword(orgId: string, userId: string, newPassword: string) {
  const { data } = await api.post<{ success: boolean; message: string }>(
    `/platform/organizations/${orgId}/users/${userId}/reset-password`,
    { newPassword },
  )
  return data
}

export async function impersonateOrganizationUser(orgId: string, userId: string) {
  const { data } = await api.post<ImpersonationResponse>(
    `/platform/organizations/${orgId}/users/${userId}/impersonate`,
  )
  return data
}

export async function listSuperadmins() {
  const { data } = await api.get<{ data: Superadmin[] }>('/platform/superadmins')
  return data.data
}

export async function createSuperadmin(values: { name: string; email: string; password: string }) {
  const { data } = await api.post<{ data: Superadmin }>('/platform/superadmins', values)
  return data.data
}

export async function setSuperadminActive(id: string, isActive: boolean) {
  const { data } = await api.patch<{ data: Superadmin }>(`/platform/superadmins/${id}/status`, {
    isActive,
  })
  return data.data
}

export async function listAuditLogs(params: {
  page?: number
  limit?: number
  action?: string
  resourceType?: string
  organizationId?: string
  search?: string
}) {
  const { data } = await api.get<{
    data: AuditLog[]
    pagination: { page: number; limit: number; total: number }
  }>('/platform/audit-logs', { params })
  return data
}
