import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { ListWorkOrdersQuery } from './workOrders.schema';
import {
  createWorkOrder,
  deleteWorkOrder,
  getWorkOrderById,
  listWorkOrders,
  updateWorkOrder,
} from './workOrders.service';

export const listWorkOrdersHandler = asyncHandler(async (req: Request, res: Response) => {
  const result = await listWorkOrders(req.query as unknown as ListWorkOrdersQuery, req.user!);
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const getWorkOrderHandler = asyncHandler(async (req: Request, res: Response) => {
  const order = await getWorkOrderById(String(req.params.id), req.user!);
  res.status(200).json({
    success: true,
    data: order,
  });
});

export const createWorkOrderHandler = asyncHandler(async (req: Request, res: Response) => {
  const order = await createWorkOrder(req.body, req.user!);
  res.status(201).json({
    success: true,
    message: `Work order ${order.orderNumber} created successfully.`,
    data: order,
  });
});

export const updateWorkOrderHandler = asyncHandler(async (req: Request, res: Response) => {
  const order = await updateWorkOrder(String(req.params.id), req.body, req.user!);
  res.status(200).json({
    success: true,
    message: `Work order ${order.orderNumber} updated successfully.`,
    data: order,
  });
});

export const deleteWorkOrderHandler = asyncHandler(async (req: Request, res: Response) => {
  const deleted = await deleteWorkOrder(String(req.params.id), req.user!);
  res.status(200).json({
    success: true,
    message: `Work order ${deleted.orderNumber} deleted successfully.`,
    data: deleted,
  });
});
