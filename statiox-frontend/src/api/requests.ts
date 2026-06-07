import api from './client';
import type { StationeryRequest, CreateRequestBody } from '../types';

export const createRequest = (data: CreateRequestBody) =>
  api.post<StationeryRequest>('/api/requests', data).then((r) => r.data);

export const getMyRequests = () =>
  api.get<StationeryRequest[]>('/api/requests/my').then((r) => r.data);

export const getRequest = (id: number) =>
  api.get<StationeryRequest>(`/api/requests/${id}`).then((r) => r.data);

export const withdrawRequest = (id: number) =>
  api.patch(`/api/requests/${id}/withdraw`).then((r) => r.data);

export const requestCancellation = (id: number) =>
  api.patch(`/api/requests/${id}/request-cancellation`).then((r) => r.data);

export const getPendingApprovals = () =>
  api.get<StationeryRequest[]>('/api/requests/pending-approval').then((r) => r.data);

export const approveRequest = (id: number, remarks?: string) =>
  api.patch(`/api/requests/${id}/approve`, remarks ? { remarks } : {}).then((r) => r.data);

export const rejectRequest = (id: number, remarks?: string) =>
  api.patch(`/api/requests/${id}/reject`, remarks ? { remarks } : {}).then((r) => r.data);

export const approveCancellation = (id: number, remarks?: string) =>
  api
    .patch(`/api/requests/${id}/approve-cancellation`, remarks ? { remarks } : {})
    .then((r) => r.data);
