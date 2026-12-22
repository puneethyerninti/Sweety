import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';
import { verifyAuthToken } from '../services/auth.service.js';
import { AppError } from '../utils/errors.js';

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = req.cookies?.[env.COOKIE_NAME];
  if (!token || typeof token !== 'string') {
    next(new AppError(401, 'Authentication required. Please sign in.', 'UNAUTHORIZED'));
    return;
  }

  try {
    req.user = verifyAuthToken(token);
    next();
  } catch {
    next(new AppError(401, 'Your session has expired. Please sign in again.', 'UNAUTHORIZED'));
  }
}
