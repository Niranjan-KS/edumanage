import type { Request, Response } from 'express';
import { Result } from '../models/Result.js';
import { calculateGrade } from '../utils/grade.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const normalized = (b: any) => {
  if (Number(b.marksObtained) > Number(b.maximumMarks))
    throw new ApiError(422, 'Marks cannot exceed maximum marks');
  const grade = calculateGrade(Number(b.marksObtained), Number(b.maximumMarks));
  return { ...b, grade, status: grade === 'F' ? 'FAIL' : 'PASS' };
};
export const createResult = asyncHandler(async (req: Request, res: Response) =>
  res.status(201).json({
    success: true,
    message: 'Result created successfully',
    data: await Result.create(normalized(req.body)),
  }),
);
export const updateResult = asyncHandler(async (req: Request, res: Response) => {
  const current = await Result.findById(req.params.id);
  if (!current) throw new ApiError(404, 'Result not found');
  const data = normalized({ ...current.toObject(), ...req.body });
  const result = await Result.findByIdAndUpdate(req.params.id, data, {
    new: true,
    runValidators: true,
  });
  res.json({ success: true, message: 'Result updated successfully', data: result });
});
