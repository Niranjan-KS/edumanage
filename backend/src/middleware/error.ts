import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ApiError } from '../utils/ApiError.js';
export const notFound: RequestHandler = (req, _res, next) =>
  next(new ApiError(404, `Route ${req.originalUrl} not found`));
export const errorHandler: ErrorRequestHandler = (err: any, _req, res, _next) => {
  let status = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  if (err.name === 'ValidationError') {
    status = 422;
    message = Object.values(err.errors)
      .map((e: any) => e.message)
      .join(', ');
  }
  if (err.code === 11000) {
    status = 409;
    message = `${Object.keys(err.keyValue).join(', ')} already exists`;
  }
  if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid resource identifier';
  }
  res.status(status).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};
