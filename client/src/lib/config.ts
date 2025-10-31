function getWebSocketUrl(): string {
  const wsUrl = import.meta.env.VITE_WS_URL;
  if (wsUrl && (wsUrl.startsWith('ws://') || wsUrl.startsWith('wss://'))) {
    return wsUrl;
  }

  const apiUrl = import.meta.env.VITE_API_URL || '';
  if (apiUrl.startsWith('https://')) {
    return apiUrl.replace('https://', 'wss://') + '/ws';
  } else if (apiUrl.startsWith('http://')) {
    return apiUrl.replace('http://', 'ws://') + '/ws';
  }

  return '';
}

export const config = {
  api: {
    baseUrl: import.meta.env.VITE_API_URL || '',
    timeout: 30000,
  },
  websocket: {
    url: getWebSocketUrl(),
    reconnectInterval: 3000,
    maxReconnectAttempts: 5,
  },
  auth: {
    tokenKey: 'auth_token',
    userKey: 'user',
    tokenExpiry: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
  },
} as const;

export type Config = typeof config;
