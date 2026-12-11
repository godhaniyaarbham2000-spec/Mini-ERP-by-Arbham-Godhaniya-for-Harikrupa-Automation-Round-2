import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/role.middleware';
import { validate } from '../../middlewares/validate.middleware';
import {
  createWorkOrderHandler,
  deleteWorkOrderHandler,
  getWorkOrderHandler,
  listWorkOrdersHandler,
  updateWorkOrderHandler,
} from './workOrders.controller';
import {
  createWorkOrderSchema,
  listWorkOrdersQuerySchema,
  updateWorkOrderSchema,
  workOrderIdParamSchema,
} from './workOrders.schema';

const router = Router();

router.use(authenticate);

router.get('/', validate(listWorkOrdersQuerySchema, 'query'), listWorkOrdersHandler);
router.get('/:id', validate(workOrderIdParamSchema, 'params'), getWorkOrderHandler);
router.post(
  '/',
  authorize(Role.ADMIN),
  validate(createWorkOrderSchema, 'body'),
  createWorkOrderHandler
);
router.patch(
  '/:id',
  validate(workOrderIdParamSchema, 'params'),
  validate(updateWorkOrderSchema, 'body'),
  updateWorkOrderHandler
);
router.delete(
  '/:id',
  authorize(Role.ADMIN),
  validate(workOrderIdParamSchema, 'params'),
  deleteWorkOrderHandler
);

export default router;
