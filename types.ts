
export enum UserRole {
  ADMIN = 'ADMIN',
  HOSTER = 'HOSTER',
  CLIENT = 'CLIENT'
}

export enum HosterStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export enum LicenseStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  EXPIRED = 'EXPIRED'
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  password?: string;
  role: UserRole;
  status: HosterStatus;
  profilePic?: string;
  robotName?: string;
  robotDescription?: string;
}

export interface Robot {
  id: string;
  hosterId: string;
  name: string;
  description: string;
  fileName: string;
  platform: 'MT4' | 'MT5' | 'BOTH';
  brokers: string[];
  symbols: string[];
  lotSize: number;
  isActive: boolean;
  profilePic?: string;
  eaFileUrl?: string; // Reference to the uploaded EA file
}

export interface LicenseKey {
  id: string;
  key: string;
  robotId: string; // The specific robot linked to this license
  hosterId: string;
  clientId?: string;
  status: LicenseStatus;
  expiryDate: string;
  isPaid: boolean;
}
