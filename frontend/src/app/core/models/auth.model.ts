export interface LoginRequest {
  username: string;
  password: string;
}

export interface AuthSession {
  token: string;
  expiresAt: string;
  userId: number;
  username: string;
  fullName: string;
  blockNumber: string;
  role: 'Warga' | 'Admin';
}
