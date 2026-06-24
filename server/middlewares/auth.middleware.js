import jwt from 'jsonwebtoken';
import env from '../config/env.js';

export const verifyToken = (req, res, next) => {
  // const token = req.cookies.token || req.headers.authorization?.split(' ')[1];
  // jwt.verify(token, env.JWT_SECRET, ...)
  next();
};
