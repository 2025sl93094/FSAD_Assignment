import api from './client';

export const getHelp = () =>
  api.get('/api/help').then((r) => r.data);
