import api from './client';

export const getCostReport = () =>
  api.get('/api/reports/cost').then((r) => r.data);
