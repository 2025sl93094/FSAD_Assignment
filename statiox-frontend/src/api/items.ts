import api from './client';
import type { Item, CreateItemRequest } from '../types';

export const getItems = () =>
  api.get<Item[]>('/api/items').then((r) => r.data);

export const getItem = (id: number) =>
  api.get<Item>(`/api/items/${id}`).then((r) => r.data);

export const createItem = (data: CreateItemRequest) =>
  api.post<Item>('/api/items', data).then((r) => r.data);

export const updateItem = (id: number, data: CreateItemRequest) =>
  api.put<Item>(`/api/items/${id}`, data).then((r) => r.data);

export const deleteItem = (id: number) =>
  api.delete(`/api/items/${id}`).then((r) => r.data);
