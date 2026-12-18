import client from '../api/client';
import { resourceService } from './resourceService';
export const studentService = {
  ...resourceService('/students'),
  attendance: async (id: string) => (await client.get(`/students/${id}/attendance`)).data.data,
  results: async (id: string) => (await client.get(`/students/${id}/results`)).data.data,
  fees: async (id: string) => (await client.get(`/students/${id}/fees`)).data.data,
};
