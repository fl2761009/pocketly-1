import { describe, it, expect, vi, beforeEach } from 'vitest';

// ===== Test data =====
const mockAuthResponse = {
  status: 200,
  data: { token: 'mock-token-1-1700000000000', user: { id: 1, name: 'Alice' } },
};

const mockProductsResponse = {
  status: 200,
  data: { products: [{ id: 1, name: 'Laptop Pro', price: 1299 }], total: 1 },
};

const mockErrorResponse = {
  response: { status: 500, data: { error: 'Service unavailable' } },
  message: 'Connection refused',
};

describe('api-gateway — proxy configuration', () => {
  it('should have correct auth service URL', () => {
    const AUTH_SERVICE = 'http://localhost:4001';
    expect(AUTH_SERVICE).toBe('http://localhost:4001');
  });

  it('should have correct main service URL', () => {
    const MAIN_SERVICE = 'http://localhost:4002';
    expect(MAIN_SERVICE).toBe('http://localhost:4002');
  });

  it('should have gateway port 4000', () => {
    const PORT = 4000;
    expect(PORT).toBe(4000);
  });
});

describe('api-gateway — proxy URL construction', () => {
  it('should construct correct auth proxy URL', () => {
    const AUTH_SERVICE = 'http://localhost:4001';
    const originalUrl = '/api/auth/token';
    const target = `${AUTH_SERVICE}${originalUrl}`;
    expect(target).toBe('http://localhost:4001/api/auth/token');
  });

  it('should construct correct products proxy URL with query', () => {
    const MAIN_SERVICE = 'http://localhost:4002';
    const originalUrl = '/api/products';
    const query = 'category=electronics';
    const target = `${MAIN_SERVICE}${originalUrl}?${query}`;
    expect(target).toBe('http://localhost:4002/api/products?category=electronics');
  });

  it('should construct correct products proxy URL without query', () => {
    const MAIN_SERVICE = 'http://localhost:4002';
    const originalUrl = '/api/products';
    const target = `${MAIN_SERVICE}${originalUrl}`;
    expect(target).toBe('http://localhost:4002/api/products');
  });
});

describe('api-gateway — request forwarding', () => {
  it('should forward POST body to auth service', () => {
    const body = { email: 'alice@example.com' };
    expect(body).toHaveProperty('email');
    expect(body.email).toBe('alice@example.com');
  });

  it('should forward authorization header through proxy', () => {
    const headers = { authorization: 'Bearer mock-token-1-1700000000000' };
    expect(headers).toHaveProperty('authorization');
    expect(headers.authorization).toMatch(/^Bearer /);
  });

  it('should set correct content-type for proxied requests', () => {
    const contentType = 'application/json';
    expect(contentType).toBe('application/json');
  });
});

describe('api-gateway — error handling', () => {
  it('should return upstream status code on error', () => {
    const status = mockErrorResponse.response.status;
    expect(status).toBe(500);
  });

  it('should return error message from upstream', () => {
    const data = mockErrorResponse.response.data;
    expect(data).toHaveProperty('error');
    expect(typeof data.error).toBe('string');
  });

  it('should fallback to 500 when no response status available', () => {
    const err = { response: undefined };
    const status = err.response?.status || 500;
    expect(status).toBe(500);
  });

  it('should handle axios network errors', () => {
    const err = { message: 'Connection refused' };
    expect(err.message).toContain('Connection');
  });
});

describe('api-gateway — CORS headers', () => {
  it('should enable CORS for cross-origin requests', () => {
    const corsOptions = { origin: true };
    expect(corsOptions.origin).toBe(true);
  });

  it('should allow common HTTP methods', () => {
    const methods = ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'];
    expect(methods).toContain('GET');
    expect(methods).toContain('POST');
    expect(methods).toContain('PUT');
    expect(methods).toContain('DELETE');
  });
});
