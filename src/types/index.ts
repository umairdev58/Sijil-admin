export type OrganizationStatus = 'active' | 'suspended'
export type OrganizationPlan = 'free' | 'standard' | 'enterprise'
export type TenantUserRole = 'admin' | 'employee'

export interface Superadmin {
  id: string
  _id?: string
  name: string
  email: string
  role: 'superadmin'
  isActive?: boolean
  lastLogin?: string | null
  createdAt?: string
}

export interface AuthResponse {
  token: string
  user: Superadmin
}

export interface OrganizationBranding {
  primaryColor?: string
  secondaryColor?: string
  accentColor?: string
  invoiceFooter?: string
  [key: string]: string | undefined
}

export interface Organization {
  _id: string
  name: string
  slug: string
  legalName: string
  tradingName: string
  trn: string
  address: string
  phone: string
  email: string
  website: string
  logoUrl: string
  branding?: OrganizationBranding
  plan: OrganizationPlan
  seatLimit: number
  status: OrganizationStatus
  users?: number
  activeUsers?: number
  admins?: number
  lastActivity?: string
  lastActiveUser?: { name: string; email: string; lastLogin: string } | null
  createdAt: string
  updatedAt: string
}

export interface OrganizationFormValues {
  name: string
  slug: string
  legalName: string
  tradingName: string
  trn: string
  address: string
  phone: string
  email: string
  website: string
  logoUrl: string
  plan: OrganizationPlan
  seatLimit: number | string
  adminName: string
  adminEmail: string
  adminPassword: string
}

export interface OrganizationListResponse {
  success: boolean
  data: Organization[]
  pagination: {
    page: number
    limit: number
    total: number
  }
}

export interface TenantUser {
  id: string
  _id: string
  name: string
  email: string
  role: TenantUserRole
  department: string
  position: string
  isActive: boolean
  organizationId: string
  lastLogin?: string | null
  createdAt: string
  updatedAt: string
}

export interface DashboardStats {
  totals: {
    organizations: number
    activeOrganizations: number
    suspendedOrganizations: number
    users: number
    activeUsers: number
    superadmins: number
  }
  planBreakdown: Record<string, number>
  recentOrganizations: Organization[]
  recentUsers: Array<{
    _id: string
    name: string
    email: string
    role: TenantUserRole
    isActive: boolean
    createdAt: string
    organizationId?: { _id: string; name: string; slug: string } | null
  }>
}

export interface AuditLog {
  _id: string
  actorEmail: string
  actorRole: string
  action: string
  resourceType: string
  resourceId?: string | null
  organizationId?: { _id: string; name: string; slug: string } | null
  metadata?: Record<string, unknown>
  ip?: string
  createdAt: string
}

export interface ImpersonationResponse {
  success: boolean
  token: string
  redirectUrl: string
  user: TenantUser
  organization: Organization
}
