import { body, param } from 'express-validator';
export const mongoId = (name = 'id') => param(name).isMongoId().withMessage(`Invalid ${name}`);
export const loginRules = [
  body('email').isEmail().normalizeEmail().withMessage('A valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];
export const studentRules = [
  body('studentId').notEmpty().withMessage('Student ID is required'),
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
];
