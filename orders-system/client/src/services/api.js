const API_URL = import.meta.env.VITE_API_URL;

export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token');

  const headers = {};
  if (body) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // token expirado: limpa a sessão e avisa o resto da aplicação
    if (response.status === 401 && token) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.dispatchEvent(new Event('auth:expired'));
    }
    const error = new Error(data?.message || 'Erro inesperado');
    error.status = response.status;
    throw error;
  }

  return data;
}