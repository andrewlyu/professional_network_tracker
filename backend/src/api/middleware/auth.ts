import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface UserPayload {
  userId: string;
  email: string;
}

export interface AuthenticatedRequest extends Request {
  user: UserPayload;
}

function getTokenFromRequest(req: Request): string | null {
  // Try cookie first
  const cookieToken = req.cookies?.session;
  if (cookieToken) {
    return cookieToken;
  }

  // Try Authorization header
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }

  return null;
}

export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const token = getTokenFromRequest(req);

  if (!token) {
    res.status(401).json({
      error: 'Unauthorized',
      message: 'No authentication token provided',
    });
    return;
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET not configured');
    }

    const decoded = jwt.verify(token, secret) as UserPayload;

    // Attach user to request
    (req as AuthenticatedRequest).user = decoded;

    next();
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invalid token';
    res.status(401).json({
      error: 'Unauthorized',
      message,
    });
  }
}

/**
 * Generate a JWT token for a user
 */
export function generateToken(user: UserPayload): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET not configured');
  }

  const expiresIn = process.env.JWT_EXPIRES_IN || '15m';

  return jwt.sign(user, secret, { expiresIn });
}

/**
 * Optional auth middleware - attaches user if token is valid, but doesn't require it
 */
export async function optionalAuthMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const token = getTokenFromRequest(req);

  if (token) {
    try {
      const secret = process.env.JWT_SECRET;
      if (secret) {
        const decoded = jwt.verify(token, secret) as UserPayload;
        (req as AuthenticatedRequest).user = decoded;
      }
    } catch {
      // Token invalid, but that's okay for optional auth
    }
  }

  next();
}
