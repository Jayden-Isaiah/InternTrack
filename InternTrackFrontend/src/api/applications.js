import api from './client';

export async function listApplications() {
  const { data } = await api.get('/api/applications');
  return data;
}

export async function getApplication(id) {
  const { data } = await api.get(`/api/applications/${id}`);
  return data;
}

// payload : { companyName, position, appliedDate: 'AAAA-MM-JJ', status?, notes? }
export async function createApplication(payload) {
  const { data } = await api.post('/api/applications', payload);
  return data;
}

// Remplace les champs de la candidature (PUT) ; même payload que createApplication.
export async function updateApplication(id, payload) {
  const { data } = await api.put(`/api/applications/${id}`, payload);
  return data;
}

// Le backend lit le statut dans l'URL : PATCH /api/applications/{id}/status?status=INTERVIEW
export async function updateApplicationStatus(id, status) {
  const { data } = await api.patch(`/api/applications/${id}/status`, null, { params: { status } });
  return data;
}

export async function deleteApplication(id) {
  await api.delete(`/api/applications/${id}`);
}