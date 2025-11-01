function normalizeUrl(url: string): string {
  if (!url) return '';
  return url.endsWith('/') ? url.slice(0, -1) : url;
}

function getApiBaseUrl(): string {
  const apiUrl = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL;
  if (!apiUrl) {
    console.error('VITE_API_URL or VITE_API_BASE_URL environment variable is not configured. Please set it in your environment variables.');
    return '';
  }
  return normalizeUrl(apiUrl);
}

function getWebSocketUrl(): string {
  const wsUrl = import.meta.env.VITE_WS_URL;
  if (wsUrl && (wsUrl.startsWith('ws://') || wsUrl.startsWith('wss://'))) {
    return normalizeUrl(wsUrl);
  }

  const apiUrl = getApiBaseUrl();
  if (!apiUrl) return '';
  
  if (apiUrl.startsWith('https://')) {
    return apiUrl.replace('https://', 'wss://') + '/ws';
  } else if (apiUrl.startsWith('http://')) {
    return apiUrl.replace('http://', 'ws://') + '/ws';
  }

  return '';
}

export function validateConfig(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!config.api.baseUrl) {
    errors.push('VITE_API_URL or VITE_API_BASE_URL is required but not configured');
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}

export const config = {
  api: {
    baseUrl: getApiBaseUrl(),
    timeout: 30000,
  },
  websocket: {
    url: getWebSocketUrl(),
    reconnectInterval: 3000,
    maxReconnectAttempts: Number.POSITIVE_INFINITY,
  },
  auth: {
    tokenKey: 'token',
    userKey: 'user',
    tokenExpiry: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
  },
} as const;

export type Config = typeof config;

export function buildApiUrl(endpoint: string): string {
  if (!config.api.baseUrl) {
    throw new Error('API URL not configured. Please set VITE_API_URL or VITE_API_BASE_URL environment variable.');
  }
  
  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${config.api.baseUrl}${normalizedEndpoint}`;
}
