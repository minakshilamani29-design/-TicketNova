import { verifyToken } from '../lib/jwt.js';

/** Resolve the current user from the JWT and the authoritative store, so role
 * changes or deleted accounts take effect immediately rather than at token expiry. */
export function attachUser(store) {
  return async (req, _res, next) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    req.user = null;
    if (token) {
      try {
        const payload = verifyToken(token);
        const current = await store.getUserById(payload.id);
        // Sessions issued before a password reset are no longer valid.
        const currentPwdAt = current?.passwordChangedAt ? new Date(current.passwordChangedAt).getTime() : 0;
        if (current && (payload.pwdAt || 0) === currentPwdAt) {
          req.user = { id: current.id, role: current.role, email: current.email };
        }
      } catch {
        req.user = null;
      }
    }
    next();
  };
}

export function requireAuth(req, _res, next) {
  if (!req.user) return next(errorResponse('Authentication required.', 401));
  next();
}

export function requireAdmin(req, _res, next) {
  if (!req.user) return next(errorResponse('Authentication required.', 401));
  if (req.user.role !== 'admin') return next(errorResponse('Administrator access required.', 403));
  next();
}

export function errorResponse(message, status) {
  const err = new Error(message);
  err.status = status;
  return err;
}
