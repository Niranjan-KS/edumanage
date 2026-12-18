import client from '../api/client';
export const authService = {
  login: async (email: string, password: string) =>
    (await client.post('/auth/login', { email, password })).data.data,
  me: async () => (await client.get('/auth/me')).data.data,
};
