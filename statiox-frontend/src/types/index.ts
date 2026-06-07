export interface UserProfile {
  fullName: string;
  email: string;
  role: 'LECTURER' | 'PROFESSOR' | 'HEAD_OF_DEPARTMENT' | 'DEAN' | 'PRINCIPAL' | 'MANAGER';
  superiorEmail: string;
  maxPurchaseValue: number;
}

export interface Item {
  id: number;
  name: string;
  description: string;
  quantityInStock: number;
  unitPrice: number;
}

export type RequestStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'WITHDRAWN'
  | 'CANCELLATION_PENDING'
  | 'CANCELLED';

export interface RequestItem {
  itemId: number;
  quantity: number;
  item?: Item;
  unitPrice?: number;
}

export interface StationeryRequest {
  id: number;
  requesterEmail: string;
  superiorEmail: string;
  requiredFromDate: string;
  requiredToDate: string;
  remarks: string;
  status: RequestStatus;
  items: RequestItem[];
  createdAt: string;
  approverRemarks?: string;
}

export interface AuthResponse {
  token: string;
}

export interface CreateItemRequest {
  name: string;
  description: string;
  quantityInStock: number;
  unitPrice: number;
}

export interface CreateRequestBody {
  superiorEmail: string;
  requiredFromDate: string;
  requiredToDate: string;
  remarks: string;
  items: { itemId: number; quantity: number }[];
}

export const ROLES = [
  { id: 1, name: 'LECTURER', label: 'Lecturer' },
  { id: 2, name: 'PROFESSOR', label: 'Professor' },
  { id: 3, name: 'HEAD_OF_DEPARTMENT', label: 'Head of Department' },
  { id: 4, name: 'DEAN', label: 'Dean' },
  { id: 5, name: 'PRINCIPAL', label: 'Principal' },
  { id: 6, name: 'MANAGER', label: 'Manager' },
] as const;
