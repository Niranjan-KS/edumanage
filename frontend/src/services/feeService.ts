import client from '../api/client';
import { resourceService } from './resourceService';
export const feeService = {
  ...resourceService('/fees'),
  pay: async (id: string, amount: number, paymentMethod: string) =>
    (await client.post(`/fees/${id}/pay`, { amount, paymentMethod })).data,
};
