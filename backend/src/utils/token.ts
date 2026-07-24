import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import { AuthUser } from '../types/express';

export function signToken(user: AuthUser): string {
  const payload = { sub: user.id, email: user.email, role: user.role };
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  } as SignOptions);
}

export function verifyToken(token: string): AuthUser {
  const decoded = jwt.verify(token, env.JWT_SECRET) as {
    sub: string;
    email: string;
    role: AuthUser['role'];
  };
  return { id: decoded.sub, email: decoded.email, role: decoded.role };
}
