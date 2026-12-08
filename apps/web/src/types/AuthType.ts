export interface AuthUser {
  uuid: string;
  email: string;
  roles: string[];
  permission: string[];
}

export interface AuthRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: Date;
  email: string;
  roles: string[];
}
