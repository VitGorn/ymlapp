import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API_BASE = `${BACKEND_URL}/api`;

// Create axios instance
const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Helper to add authKey to requests
const withAuth = (params = {}) => {
  const authKey = localStorage.getItem('authKey');
  if (authKey) {
    return { ...params, authKey };
  }
  return params;
};

// ==================== AUTH API ====================

export const authApi = {
  checkEmail: async (email) => {
    const response = await api.post('/auth/check-email', { email });
    return response.data;
  },

  login: async (email, password, code = '', name = '') => {
    const response = await api.post('/auth/login', { email, password, code, name });
    return response.data;
  },

  requestActivation: async (email) => {
    const response = await api.post('/auth/request-activation', { email });
    return response.data;
  },

  requestPasswordReset: async (email) => {
    const response = await api.post('/auth/request-password-reset', { email });
    return response.data;
  },

  passwordReset: async (code, password) => {
    const response = await api.post('/auth/password-reset', { code, password });
    return response.data;
  },
};

// ==================== DEVICES API ====================

export const devicesApi = {
  getAll: async () => {
    const response = await api.get('/devices', { params: withAuth() });
    return response.data;
  },

  getOne: async (id, sig) => {
    const response = await api.get(`/device/${id}`, { params: withAuth({ sig }) });
    return response.data;
  },

  saveControlParam: async (id, sig, param, value) => {
    const response = await api.post('/device/control', 
      { id, sig, param, value },
      { params: withAuth() }
    );
    return response.data;
  },

  saveName: async (id, sig, name) => {
    const response = await api.post('/device/name',
      { id, sig, name },
      { params: withAuth() }
    );
    return response.data;
  },

  attachDevice: async (id, sig, email) => {
    const response = await api.post('/device/attach',
      { id, sig, email },
      { params: withAuth() }
    );
    return response.data;
  },
};

// ==================== CHART API ====================

export const chartApi = {
  getYmlTr: async (id, sig, period = 'day') => {
    const response = await api.get(`/device/${id}/chart/yml-tr`, {
      params: withAuth({ sig, period })
    });
    return response.data;
  },

  getSten3: async (id, sig, period = 'day') => {
    const response = await api.get(`/device/${id}/chart/sten3`, {
      params: withAuth({ sig, period })
    });
    return response.data;
  },

  getSten3Heater: async (id, sig, period = 'day') => {
    const response = await api.get(`/device/${id}/chart/sten3-heater`, {
      params: withAuth({ sig, period })
    });
    return response.data;
  },
};

// ==================== SCHEDULE API ====================

export const scheduleApi = {
  get: async (id, sig) => {
    const response = await api.get(`/device/${id}/schedule`, {
      params: withAuth({ sig })
    });
    return response.data;
  },

  save: async (id, sig, schedule) => {
    const response = await api.post('/device/schedule',
      { id, sig, schedule: JSON.stringify(schedule) },
      { params: withAuth() }
    );
    return response.data;
  },

  saveUseSchedule: async (id, sig, use) => {
    const response = await api.post('/device/use-schedule',
      { id, sig, use },
      { params: withAuth() }
    );
    return response.data;
  },
};

// ==================== SENSOR API ====================

export const sensorApi = {
  saveName: async (id, sig, num, name) => {
    const response = await api.post('/device/sensor/name',
      { id, sig, num, name },
      { params: withAuth() }
    );
    return response.data;
  },

  changeRole: async (id, sig, num, role) => {
    const response = await api.post('/device/sensor/role',
      { id, sig, num, role },
      { params: withAuth() }
    );
    return response.data;
  },

  remove: async (id, sig, num) => {
    const response = await api.post('/device/sensor/remove',
      { id, sig, num },
      { params: withAuth() }
    );
    return response.data;
  },
};

// ==================== USER API ====================

export const userApi = {
  getSettings: async () => {
    const response = await api.get('/user/settings', { params: withAuth() });
    return response.data;
  },

  saveSettings: async (timeZone) => {
    const response = await api.post('/user/settings',
      { timeZone },
      { params: withAuth() }
    );
    return response.data;
  },
};

// ==================== SOFTWARE API ====================

export const softwareApi = {
  checkVersion: async (id, sig) => {
    const response = await api.get(`/device/${id}/software/version`, {
      params: withAuth({ sig })
    });
    return response.data;
  },
};

export default api;
