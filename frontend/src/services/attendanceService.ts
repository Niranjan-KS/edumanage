import client from '../api/client';
import { resourceService } from './resourceService';
export const attendanceService = {
  ...resourceService('/attendance'),
  save: async (records: unknown[]) => (await client.post('/attendance', { records })).data,
};
