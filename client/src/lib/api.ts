import { buildApiUrl } from "./config";
import { clearSession, getAuthToken } from "./auth-storage";

export interface ApiError {
  code: string;
  message: string;
  details?: any;
}

export class ApiException extends Error {
  constructor(
    public code: string,
    message: string,
    public details?: any,
    public status?: number
  ) {
    super(message);
    this.name = "ApiException";
  }
}

export interface RequestOptions {
  params?: Record<string, any>;
  headers?: HeadersInit;
  skipAuth?: boolean;
  fallbackEndpoints?: string[];
}

const FALLBACK_STATUSES = new Set([404, 405]);

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorData: any;
    try {
      errorData = await response.json();
    } catch {
      errorData = { message: response.statusText };
    }

    const code = errorData.code || errorData.error?.code || `HTTP_${response.status}`;
    const message = errorData.message || errorData.error?.message || response.statusText;

    if (response.status === 401) {
      clearSession();
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("auth:unauthorized", {
            detail: message || "Login expired, please sign in again",
          })
        );
      }
      throw new ApiException(code || "UNAUTHORIZED", message || "Unauthorized", errorData, 401);
    }

    if (response.status === 403 && code === "PRO_REQUIRED") {
      throw new ApiException("PRO_REQUIRED", message, errorData, 403);
    }

    throw new ApiException(code, message, errorData, response.status);
  }

  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return await response.json();
  }

  return {} as T;
}

function buildUrl(endpoint: string, params?: Record<string, any>): string {
  const url = new URL(buildApiUrl(endpoint));
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value));
      }
    });
  }
  return url.toString();
}

async function rawRequest<T>(
  method: string,
  endpoint: string,
  data?: any,
  options: RequestOptions = {}
): Promise<T> {
  const url = buildUrl(endpoint, options.params);

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (!options.skipAuth) {
    const token = getAuthToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  const init: RequestInit = {
    method,
    headers,
  };

  if (data !== undefined && method !== "GET") {
    init.body = data instanceof FormData ? data : JSON.stringify(data);
    if (data instanceof FormData) {
      delete (init.headers as Record<string, string>)["Content-Type"];
    }
  }

  const response = await fetch(url, init);
  return handleResponse<T>(response);
}

async function request<T>(
  method: string,
  endpoint: string,
  data?: any,
  options: RequestOptions = {}
): Promise<T> {
  const endpoints = [endpoint, ...(options.fallbackEndpoints ?? [])];
  let lastError: unknown = null;

  for (let index = 0; index < endpoints.length; index++) {
    const currentEndpoint = endpoints[index];
    const isLast = index === endpoints.length - 1;

    try {
      return await rawRequest<T>(method, currentEndpoint, data, options);
    } catch (error) {
      if (
        !isLast &&
        error instanceof ApiException &&
        error.status !== undefined &&
        FALLBACK_STATUSES.has(error.status)
      ) {
        lastError = error;
        continue;
      }
      throw error;
    }
  }

  if (lastError) {
    throw lastError;
  }

  throw new ApiException("UNKNOWN_ERROR", "Request failed", undefined, undefined);
}

export const api = {
  get<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    return request<T>("GET", endpoint, undefined, options);
  },

  post<T>(endpoint: string, data?: any, options?: RequestOptions): Promise<T> {
    return request<T>("POST", endpoint, data, options);
  },

  put<T>(endpoint: string, data?: any, options?: RequestOptions): Promise<T> {
    return request<T>("PUT", endpoint, data, options);
  },

  patch<T>(endpoint: string, data?: any, options?: RequestOptions): Promise<T> {
    return request<T>("PATCH", endpoint, data, options);
  },

  delete<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    return request<T>("DELETE", endpoint, undefined, options);
  },
};

export { buildApiUrl };
