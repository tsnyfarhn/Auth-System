import type { LoginRequest } from '../types/Request/AuthRequest';
import type {
  LoginResponse,
  TokenResponse,
} from '../types/Response/AuthResponse';
import API_URL from './Api';

const ENDPOINT = `${API_URL}/auth`;

export async function LoginAsync(
  request: LoginRequest,
): Promise<LoginResponse['data']> {
  const response = await fetch(`${ENDPOINT}/login`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.message ?? 'Login Failed');
  }

  const result = await response.json();
  return result.data;
}

export async function RefreshTokenAsync(): Promise<TokenResponse['data']> {
  const response = await fetch(`${ENDPOINT}/refresh-token`, {
    method: 'POST',
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Session expired');
  }

  const result = await response.json();
  return result.data;
}

export async function LogoutAsync(): Promise<void> {
  const response = await fetch(`${ENDPOINT}/logout`, {
    method: 'POST',
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Logout Failed');
  }
}

export async function LogoutAllAsync(): Promise<void> {
  const response = await fetch(`${ENDPOINT}/logout-all`, {
    method: 'POST',
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Logout All Failed');
  }
}
