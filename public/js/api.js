const API_BASE = window.location.origin + '/api';

async function request(url, options = {}) {
  const token = localStorage.getItem('auth_token');

  const config = {
    headers: {
      'Accept': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...options.headers
    },
    ...options,
  };

  if (options.body && !(options.body instanceof FormData)) {
    config.headers['Content-Type'] = 'application/json';
    config.body = JSON.stringify(options.body);
  }

  const response = await fetch(API_BASE + url, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || '请求失败');
  }

  return data;
}

const api = {
  auth: {
    async register(data) {
      return request('/auth/register', { method: 'POST', body: data });
    },
    async login(data) {
      return request('/auth/login', { method: 'POST', body: data });
    },
    async me() {
      return request('/auth/me', { method: 'GET' });
    }
  },

  rooms: {
    async listPublic() {
      return request('/rooms/public', { method: 'GET' });
    },
    async myRooms() {
      return request('/rooms/mine', { method: 'GET' });
    },
    async create(data) {
      return request('/rooms', { method: 'POST', body: data });
    },
    async join(id) {
      return request(`/rooms/${id}/join`, { method: 'POST' });
    },
    async leave(id) {
      return request(`/rooms/${id}/leave`, { method: 'POST' });
    },
    async members(id) {
      return request(`/rooms/${id}/members`, { method: 'GET' });
    }
  },

  messages: {
    async list(roomId, limit = 50, before) {
      let url = `/${roomId}/messages?limit=${limit}`;
      if (before) url += `&before=${before}`;
      return request(url, { method: 'GET' });
    },
    async send(roomId, formData) {
      return request(`/${roomId}/messages`, { method: 'POST', body: formData });
    }
  },

  users: {
    async search(q) {
      return request(`/users/search?q=${encodeURIComponent(q)}`, { method: 'GET' });
    }
  },

  files: {
    async upload(file) {
      const formData = new FormData();
      formData.append('file', file);
      return request('/files/upload', { method: 'POST', body: formData });
    }
  }
};