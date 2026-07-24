import bcrypt from 'bcryptjs';
import { userRepository } from '../repositories/userRepository';
import { ConflictError, UnauthorizedError } from '../utils/errors';
import { signToken } from '../utils/token';

const SALT_ROUNDS = 10;

export const authService = {
  async register(email: string, name: string, password: string) {
    const existing = await userRepository.findByEmail(email);
    if (existing) throw new ConflictError('Email already registered');

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await userRepository.create({ email, name, passwordHash });
    const authUser = { id: user.id, email: user.email, role: user.role };
    return { token: signToken(authUser), user: authUser };
  },

  async login(email: string, password: string) {
    const user = await userRepository.findByEmail(email);
    if (!user) throw new UnauthorizedError('Invalid credentials');

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new UnauthorizedError('Invalid credentials');

    const authUser = { id: user.id, email: user.email, role: user.role };
    return { token: signToken(authUser), user: authUser };
  },

  async me(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) throw new UnauthorizedError();
    return { id: user.id, email: user.email, name: user.name, role: user.role };
  },
};
