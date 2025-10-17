import { Request, Response, NextFunction } from 'express';
import { AuthConfig } from './types.js';
import { verifyJwt } from './verifier.js';

export function createAuthMiddleware(config: AuthConfig) {
  return async function authMiddleware(req: Request, res: Response, next: NextFunction) {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Missing Authorization header' });
      }
      const token = authHeader.split(' ')[1];
      const payload = await verifyJwt(token, config);
      (req as any).user = payload;
      next();
    } catch (err:any) {
      console.error('auth middleware error:', err?.message || err);
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  };
}
