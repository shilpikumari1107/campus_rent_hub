import axios from 'axios';

/**
 * Resolves API base URL. In dev we call the backend directly on 127.0.0.1:5000 (CORS is enabled)
 * so payments work even if the Vite proxy is not used or fails.
 * Set VITE_API_URL in frontend/.env only when you need a custom URL.
 */
export function resolveApiBaseURL() {
    const fromEnv = import.meta.env.VITE_API_URL?.replace(/\/$/, '');
    if (fromEnv) return fromEnv;
    if (import.meta.env.DEV) return 'http://127.0.0.1:5000/api';
    return '/api';
}

const api = axios.create({
    baseURL: resolveApiBaseURL(),
    timeout: 30000,
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

/** One retry on network failure in dev: try the other common backend URL */
api.interceptors.response.use(
    (res) => res,
    async (error) => {
        const cfg = error.config;
        if (!cfg || cfg.__netRetryDone || !import.meta.env.DEV) {
            return Promise.reject(error);
        }
        const noResponse = !error.response;
        const networkish =
            noResponse &&
            (error.code === 'ERR_NETWORK' ||
                error.code === 'ECONNABORTED' ||
                error.message === 'Network Error');
        if (!networkish) {
            return Promise.reject(error);
        }
        cfg.__netRetryDone = true;
        const current = cfg.baseURL || '';
        const alternate = current.includes('127.0.0.1')
            ? 'http://localhost:5000/api'
            : 'http://127.0.0.1:5000/api';
        return api.request({ ...cfg, baseURL: alternate });
    }
);

export default api;
