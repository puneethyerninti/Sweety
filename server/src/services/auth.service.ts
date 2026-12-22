import bcrypt from 'bcrypt';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { pool } from '../config/database.js';
import { env } from '../config/env.js';
import type { UserDTO } from '../types/index.js';
import { AppError, isPgError } from '../utils/errors.js';
import type { LoginInput, RegisterInput } from '../validation/auth.schema.js';

interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  created_at: Date | string;
}

function toUserDTO(row: Omit<UserRow, 'password_hash'>): UserDTO {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
  };
}

export function signAuthToken(user: { id: string; email: string; name: string }): string {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
    algorithm: 'HS256',
  };
  return jwt.sign({ sub: user.id, email: user.email, name: user.name }, env.JWT_SECRET, options);
}

export function verifyAuthToken(token: string): { id: string; email: string; name: string } {
  const decoded = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
  if (
    typeof decoded !== 'object' ||
    decoded === null ||
    typeof decoded.sub !== 'string' ||
    typeof decoded.email !== 'string' ||
    typeof decoded.name !== 'string'
  ) {
    throw new AppError(401, 'Invalid authentication session.', 'UNAUTHORIZED');
  }
  return {
    id: decoded.sub,
    email: decoded.email,
    name: decoded.name,
  };
}

export async function registerUser(input: RegisterInput): Promise<{ user: UserDTO; token: string }> {
  const existing = await pool.query<{ id: string }>(
    'SELECT id FROM users WHERE LOWER(email) = LOWER($1)',
    [input.email],
  );
  if (existing.rowCount && existing.rowCount > 0) {
    throw new AppError(
      409,
      'An account with this email already exists.',
      'EMAIL_TAKEN',
      { email: 'An account with this email already exists.' },
    );
  }

  const passwordHash = await bcrypt.hash(input.password, env.BCRYPT_ROUNDS);

  try {
    const result = await pool.query<Omit<UserRow, 'password_hash'>>(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, created_at`,
      [input.name, input.email, passwordHash],
    );
    const user = toUserDTO(result.rows[0]);
    const token = signAuthToken(user);
    return { user, token };
  } catch (err) {
    if (isPgError(err) && err.code === '23505') {
      throw new AppError(
        409,
        'An account with this email already exists.',
        'EMAIL_TAKEN',
        { email: 'An account with this email already exists.' },
      );
    }
    throw err;
  }
}

export async function loginUser(input: LoginInput): Promise<{ user: UserDTO; token: string }> {
  const result = await pool.query<UserRow>(
    `SELECT id, name, email, password_hash, created_at
     FROM users
     WHERE LOWER(email) = LOWER($1)`,
    [input.email],
  );

  const row = result.rows[0];
  if (!row) {
    throw new AppError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
  }

  const passwordMatches = await bcrypt.compare(input.password, row.password_hash);
  if (!passwordMatches) {
    throw new AppError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
  }

  const user = toUserDTO({
    id: row.id,
    name: row.name,
    email: row.email,
    created_at: row.created_at,
  });
  const token = signAuthToken(user);
  return { user, token };
}

export async function getCurrentUser(userId: string): Promise<UserDTO> {
  const result = await pool.query<Omit<UserRow, 'password_hash'>>(
    `SELECT id, name, email, created_at
     FROM users
     WHERE id = $1`,
    [userId],
  );
  const row = result.rows[0];
  if (!row) {
    throw new AppError(401, 'Account no longer exists.', 'UNAUTHORIZED');
  }
  return toUserDTO(row);
}
