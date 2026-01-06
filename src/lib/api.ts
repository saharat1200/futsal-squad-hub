const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

async function fetchAPI(endpoint: string, options?: RequestInit) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.statusText}`);
  }

  return response.json();
}

// Players API
export const playersAPI = {
  getAll: () => fetchAPI('/players'),
  getById: (id: string) => fetchAPI(`/players/${id}`),
  create: (data: any) => fetchAPI('/players', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: string, data: any) => fetchAPI(`/players/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id: string) => fetchAPI(`/players/${id}`, {
    method: 'DELETE',
  }),
};

// Attendance API
export const attendanceAPI = {
  getAll: () => fetchAPI('/attendance'),
  getBySession: (sessionId: string) => fetchAPI(`/attendance/session/${sessionId}`),
  getByPlayer: (playerId: string) => fetchAPI(`/attendance/player/${playerId}`),
  mark: (data: { sessionId: string; playerId: string; date: string; present: boolean }) =>
    fetchAPI('/attendance', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// Sessions API
export const sessionsAPI = {
  getAll: () => fetchAPI('/sessions'),
  getById: (id: string) => fetchAPI(`/sessions/${id}`),
  create: (data: any) => fetchAPI('/sessions', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: string, data: any) => fetchAPI(`/sessions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id: string) => fetchAPI(`/sessions/${id}`, {
    method: 'DELETE',
  }),
};

// Tactics API
export const tacticsAPI = {
  getAll: () => fetchAPI('/tactics'),
  getById: (id: string) => fetchAPI(`/tactics/${id}`),
  create: (data: any) => fetchAPI('/tactics', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: string, data: any) => fetchAPI(`/tactics/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id: string) => fetchAPI(`/tactics/${id}`, {
    method: 'DELETE',
  }),
};

