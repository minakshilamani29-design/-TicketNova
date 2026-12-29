import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const signToken = (user) =>
  jwt.sign(
    {
      id: user.id || user._id.toString(),
      role: user.role,
      email: user.email,
      pwdAt: user.passwordChangedAt ? new Date(user.passwordChangedAt).getTime() : 0,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn },
  );

export const verifyToken = (token) => jwt.verify(token, env.jwtSecret);

export const publicUser = (user) => {
  const obj = typeof user.toObject === 'function' ? user.toObject() : { ...user };
  delete obj.password;
  delete obj.__v;
  if (obj._id) {
    obj.id = obj._id.toString();
    delete obj._id;
  }
  return obj;
};
