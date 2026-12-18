import type { Request, Response } from 'express';
import type { Model } from 'mongoose';
import { CrudService } from '../services/crudService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
export const crudController = (model: Model<any>) => {
  const service = new CrudService(model);
  return {
    list: asyncHandler(async (req: Request, res: Response) => {
      const result = await service.list(req.query);
      res.json({ success: true, message: `${model.modelName}s retrieved`, ...result });
    }),
    get: asyncHandler(async (req: Request, res: Response) =>
      res.json({
        success: true,
        message: `${model.modelName} retrieved`,
        data: await service.get(String(req.params.id)),
      }),
    ),
    create: asyncHandler(async (req: Request, res: Response) =>
      res.status(201).json({
        success: true,
        message: `${model.modelName} created successfully`,
        data: await service.create(req.body),
      }),
    ),
    update: asyncHandler(async (req: Request, res: Response) =>
      res.json({
        success: true,
        message: `${model.modelName} updated successfully`,
        data: await service.update(String(req.params.id), req.body),
      }),
    ),
    remove: asyncHandler(async (req: Request, res: Response) => {
      await service.remove(String(req.params.id));
      res.json({ success: true, message: `${model.modelName} deleted successfully` });
    }),
  };
};
