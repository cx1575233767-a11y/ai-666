import { buildApiUrl, config } from "./config";

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  body?: any;
  headers?: Record<string, string>;
  requiresAuth?: boolean;
}

export const TOKEN_STORAGE_KEYS = Array.from(
  new Set([config.auth.tokenKey, "token", "auth_token"])
);

export function getStoredToken(): string | null {
  for (const key of TOKEN_STORAGE_KEYS) {
    const value = typeof window !== "undefined" ? localStorage.getItem(key) : null;
    if (value) return value;
  }
  return null;
}

export function persistToken(token: string | null) {
  if (typeof window === "undefined") return;
  TOKEN_STORAGE_KEYS.forEach((key) => {
    if (token) {
      localStorage.setItem(key, token);
    } else {
      localStorage.removeItem(key);
    }
  });
}

export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public details?: any,
    public status?: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export class ApiClient {
  private buildUrl(endpoint: string): string {
    return buildApiUrl(endpoint);
  }

  private getAuthHeaders(): Record<string, string> {
    const token = getStoredToken();
    if (token) {
      return {
        'Authorization': `Bearer ${token}`,
      };
    }
    return {};
  }

  async request<T = any>(
    endpoint: string,
    options: ApiRequestOptions = {}
  ): Promise<T> {
    const {
      method = 'GET',
      body,
      headers = {},
      requiresAuth = false,
    } = options;

    const url = this.buildUrl(endpoint);

    const requestHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      ...headers,
    };

    if (requiresAuth) {
      const authHeaders = this.getAuthHeaders();
      if (!authHeaders.Authorization) {
        throw new ApiError('AUTH_REQUIRED', '请先登录后再执行此操作', undefined, 401);
      }
      Object.assign(requestHeaders, authHeaders);
    }

    const config: RequestInit = {
      method,
      headers: requestHeaders,
    };

    if (body && method !== 'GET') {
      config.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(url, config);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const code = errorData.code || errorData.error?.code || `HTTP_${response.status}`;
        const message = errorData.message || errorData.error?.message || response.statusText;
        throw new ApiError(code, message, errorData, response.status);
      }

      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return await response.json();
      }

      return {} as T;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      if (error instanceof Error) {
        throw new ApiError('NETWORK_ERROR', error.message, undefined, undefined);
      }
      throw new ApiError('UNKNOWN_ERROR', 'An unknown error occurred');
    }
  }

  async get<T = any>(endpoint: string, requiresAuth = false): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET', requiresAuth });
  }

  async post<T = any>(endpoint: string, body: any, requiresAuth = false): Promise<T> {
    return this.request<T>(endpoint, { method: 'POST', body, requiresAuth });
  }

  async put<T = any>(endpoint: string, body: any, requiresAuth = false): Promise<T> {
    return this.request<T>(endpoint, { method: 'PUT', body, requiresAuth });
  }

  async delete<T = any>(endpoint: string, requiresAuth = false): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE', requiresAuth });
  }

  async tryEndpoints<T = any>(
    attempts: Array<string | (ApiRequestOptions & { endpoint: string })>,
    baseOptions: ApiRequestOptions = {}
  ): Promise<T> {
    if (!attempts.length) {
      throw new ApiError('NO_ENDPOINTS', '请先登录后再执行此操作?');
    }

    let lastError: unknown = null;

    for (const attempt of attempts) {
      const request = typeof attempt === 'string'
        ? { ...baseOptions, endpoint: attempt }
        : { ...baseOptions, ...attempt };

      try {
        return await this.request<T>(request.endpoint, request);
      } catch (error) {
        lastError = error;
        console.warn(`API 尝试失败: ${request.method || 'GET'} ${request.endpoint}`, error);
      }
    }

    if (lastError instanceof Error) {
      throw lastError;
    }

    throw new ApiError('ALL_ENDPOINTS_FAILED', '请先登录后再执行此操作');
  }
}

export const apiClient = new ApiClient();
