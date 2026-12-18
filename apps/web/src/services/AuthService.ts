import type {
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  ResendVerifyEmailRequest,
  ResetPasswordRequest,
  VerifyEmailRequest,
} from '../types/Request/AuthRequest';
import type { ApiResponse } from '../types/Response/ApiResponse';
import type {
  LoginResponse,
  TokenResponse,
} from '../types/Response/AuthResponse';
import API_URL from './Api';

const ENDPOINT = `${API_URL}/auth`;

export async function LoginAsync(
  request: LoginRequest,
): Promise<LoginResponse> {
  const response = await fetch(`${ENDPOINT}/login`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message ?? 'Login failed.');
  }

  return result;
}

export async function RefreshTokenAsync(): Promise<TokenResponse['data']> {
  const response = await fetch(`${ENDPOINT}/refresh-token`, {
    method: 'POST',
    credentials: 'include',
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message ?? 'Session expired.');
  }

  return result.data;
}

export async function LogoutAsync(): Promise<void> {
  const response = await fetch(`${ENDPOINT}/logout`, {
    method: 'POST',
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Logout failed.');
  }
}

export async function LogoutAllAsync(): Promise<void> {
  const response = await fetch(`${ENDPOINT}/logout-all`, {
    method: 'POST',
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Logout all failed.');
  }
}

export async function RegisterAsync(
  request: RegisterRequest,
): Promise<ApiResponse> {
  const response = await fetch(`${ENDPOINT}/register`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message ?? 'Register failed.');
  }

  return result;
}

export async function VerifyEmailAsync(
  request: VerifyEmailRequest,
): Promise<ApiResponse> {
  const response = await fetch(`${ENDPOINT}/verify-email`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message ?? 'Verify email failed.');
  }

  return result;
}

export async function ResendVerifyEmailAsync(
  request: ResendVerifyEmailRequest,
): Promise<ApiResponse> {
  const response = await fetch(`${ENDPOINT}/resend-verify`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message ?? 'Resend verify email failed.');
  }

  return result;
}

export async function ForgotPasswordAsync(
  request: ForgotPasswordRequest,
): Promise<ApiResponse> {
  const response = await fetch(`${ENDPOINT}/forgot-password`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message ?? 'Forgot password failed.');
  }

  return result;
}

export async function ResetPasswordAsync(request: ResetPasswordRequest) {
  const response = await fetch(`${ENDPOINT}/reset-password`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message ?? 'Reset password failed.');
  }

  return result;
}
