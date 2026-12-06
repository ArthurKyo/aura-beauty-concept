import type { NextFunction, Request, Response } from 'express';
import { verifyToken, type AuthTokenPayload } from '../utils/crypto.js';
import { HttpError } from '../utils/httpError.js';

export interface AuthenticatedRequest extends Request {
  user?: AuthTokenPayload;
}

export function createAuthMiddleware(authSecret: string) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      next(
        new HttpError(
          401,
          'UNAUTHORIZED',
          'Sessão ausente ou expirada. Faça login para acessar o painel.',
        ),
      );
      return;
    }

    const token = header.slice('Bearer '.length).trim();
    const payload = verifyToken(token, authSecret);
    if (!payload) {
      next(
        new HttpError(
          401,
          'INVALID_TOKEN',
          'Sua sessão expirou ou é inválida. Entre novamente.',
        ),
      );
      return;
    }

    req.user = payload;
    next();
  };
}
