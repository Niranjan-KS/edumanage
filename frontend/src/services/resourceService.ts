import client from '../api/client';
import type { Entity, Paginated } from '../types';
export const resourceService = (path: string) => ({
  list: async (params: Record<string, unknown> = {}) =>
    (await client.get<Paginated<Entity>>(path, { params })).data,
  get: async (id: string) => (await client.get(`${path}/${id}`)).data.data,
  create: async (data: Record<string, unknown>) => (await client.post(path, data)).data,
  update: async (id: string, data: Record<string, unknown>) =>
    (await client.put(`${path}/${id}`, data)).data,
  remove: async (id: string) => (await client.delete(`${path}/${id}`)).data,
});
