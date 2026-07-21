export type OrganizationStatus = 'active' | 'suspended'

export interface Superadmin {
  id: string
  name: string
  email: string
  role: 'superadmin'
}

export interface AuthResponse {
  token: string
  user: Superadmin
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
  status: OrganizationStatus
  users?: number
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
