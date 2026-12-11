import { ActivityAction, Prisma, Role, WorkOrder, WorkOrderStatus } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { emitWorkOrderChanged } from '../../socket/socket';
import { AuthenticatedUser } from '../../types/express';
import { AppError } from '../../utils/AppError';
import {
  canTransitionStatus,
  getNextAllowedStatus,
  parsePriority,
  parseStatus,
  PRIORITY_TO_API,
  STATUS_TO_API,
} from '../../utils/workOrderEnums';
import {
  CreateWorkOrderInput,
  ListWorkOrdersQuery,
  UpdateWorkOrderInput,
} from './workOrders.schema';

type WorkOrderWithAssignee = WorkOrder & {
  assignedTo: {
    id: string;
    name: string;
    username: string;
    email: string;
  } | null;
};

const assigneeSelect = {
  id: true,
  name: true,
  username: true,
  email: true,
} as const;

export const serializeWorkOrder = (order: WorkOrderWithAssignee) => {
  const now = new Date();
  const isOverdue =
    order.status !== WorkOrderStatus.COMPLETED && new Date(order.dueDate) < now;

  return {
    id: order.id,
    orderNumber: order.orderNumber,
    title: order.title,
    description: order.description,
    priority: PRIORITY_TO_API[order.priority],
    status: STATUS_TO_API[order.status],
    dueDate: order.dueDate.toISOString(),
    isOverdue,
    assignedToId: order.assignedToId,
    assignedTo: order.assignedTo,
    createdById: order.createdById,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
  };
};

const validateOperatorExists = async (operatorId: string) => {
  const operator = await prisma.user.findUnique({
    where: { id: operatorId },
    select: { id: true, name: true, role: true },
  });

  if (!operator || operator.role !== Role.OPERATOR) {
    throw new AppError(400, 'Assigned user must be a valid Operator account.');
  }

  return operator;
};

export const listWorkOrders = async (
  query: ListWorkOrdersQuery,
  actor: AuthenticatedUser
) => {
  const where: Prisma.WorkOrderWhereInput = {};

  if (actor.role === Role.OPERATOR) {
    where.assignedToId = actor.id;
  }

  if (query.status) {
    const parsedStatus = parseStatus(query.status);
    if (parsedStatus) {
      where.status = parsedStatus;
    }
  }

  if (query.priority) {
    const parsedPriority = parsePriority(query.priority);
    if (parsedPriority) {
      where.priority = parsedPriority;
    }
  }

  if (query.search) {
    where.OR = [
      { orderNumber: { contains: query.search, mode: 'insensitive' } },
      { title: { contains: query.search, mode: 'insensitive' } },
      { description: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    prisma.workOrder.findMany({
      where,
      include: { assignedTo: { select: assigneeSelect } },
      orderBy: [{ createdAt: 'desc' }],
      skip,
      take: query.limit,
    }),
    prisma.workOrder.count({ where }),
  ]);

  return {
    items: items.map(serializeWorkOrder),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    },
  };
};

export const getWorkOrderById = async (id: string, actor: AuthenticatedUser) => {
  const order = await prisma.workOrder.findUnique({
    where: { id },
    include: { assignedTo: { select: assigneeSelect } },
  });

  if (!order) {
    throw new AppError(404, 'Work order not found.');
  }

  if (actor.role === Role.OPERATOR && order.assignedToId !== actor.id) {
    throw new AppError(403, 'Access denied. You can only view work orders assigned to you.');
  }

  return serializeWorkOrder(order);
};

export const createWorkOrder = async (
  input: CreateWorkOrderInput,
  actor: AuthenticatedUser
) => {
  const existingDuplicate = await prisma.workOrder.findUnique({
    where: { orderNumber: input.orderNumber },
    select: { id: true },
  });

  if (existingDuplicate) {
    throw new AppError(409, `Work order number "${input.orderNumber}" already exists.`);
  }

  const parsedPriority = parsePriority(input.priority);
  if (!parsedPriority) {
    throw new AppError(400, 'Invalid priority value.');
  }

  const parsedStatus = input.status ? parseStatus(input.status) : WorkOrderStatus.PENDING;
  if (!parsedStatus) {
    throw new AppError(400, 'Invalid status value.');
  }

  let operatorName: string | null = null;
  if (input.assignedToId) {
    const operator = await validateOperatorExists(input.assignedToId);
    operatorName = operator.name;
  }

  const created = await prisma.$transaction(async (tx) => {
    const order = await tx.workOrder.create({
      data: {
        orderNumber: input.orderNumber,
        title: input.title,
        description: input.description,
        priority: parsedPriority,
        status: parsedStatus,
        dueDate: new Date(input.dueDate),
        assignedToId: input.assignedToId ?? null,
        createdById: actor.id,
      },
      include: { assignedTo: { select: assigneeSelect } },
    });

    await tx.activityLog.create({
      data: {
        workOrderId: order.id,
        orderNumber: order.orderNumber,
        orderTitle: order.title,
        actorId: actor.id,
        actorName: actor.name,
        action: ActivityAction.CREATED,
        details: operatorName
          ? `Created work order ${order.orderNumber} and assigned to ${operatorName}`
          : `Created work order ${order.orderNumber} (unassigned)`,
      },
    });

    return order;
  });

  emitWorkOrderChanged({
    type: 'CREATED',
    workOrderId: created.id,
    orderNumber: created.orderNumber,
    assignedToId: created.assignedToId,
    actorId: actor.id,
    actorName: actor.name,
  });

  return serializeWorkOrder(created);
};

const assertOperatorUpdatePermissions = (
  existing: WorkOrderWithAssignee,
  input: UpdateWorkOrderInput,
  actor: AuthenticatedUser
) => {
  if (existing.assignedToId !== actor.id) {
    throw new AppError(
      403,
      'Access denied. Operators can only update work orders assigned to them.'
    );
  }

  const forbiddenFields = (Object.keys(input) as Array<keyof UpdateWorkOrderInput>).filter(
    (key) => key !== 'status' && input[key] !== undefined
  );

  if (forbiddenFields.length > 0) {
    throw new AppError(
      403,
      'Operators are only allowed to update the status of assigned work orders.'
    );
  }

  if (!input.status) {
    throw new AppError(400, 'Status is required when updating as an Operator.');
  }
};

const validateStatusChange = (
  currentStatus: WorkOrderStatus,
  nextStatus: WorkOrderStatus
) => {
  if (currentStatus === nextStatus) {
    throw new AppError(
      400,
      `Work order is already in "${STATUS_TO_API[currentStatus]}" status.`
    );
  }

  if (!canTransitionStatus(currentStatus, nextStatus)) {
    const allowedNext = getNextAllowedStatus(currentStatus);
    const hint = allowedNext
      ? `Allowed next status: ${STATUS_TO_API[allowedNext]}.`
      : 'Completed work orders cannot be transitioned further.';
    throw new AppError(
      400,
      `Invalid status transition from "${STATUS_TO_API[currentStatus]}" to "${STATUS_TO_API[nextStatus]}". ${hint}`
    );
  }
};

export const updateWorkOrder = async (
  id: string,
  input: UpdateWorkOrderInput,
  actor: AuthenticatedUser
) => {
  const existing = await prisma.workOrder.findUnique({
    where: { id },
    include: { assignedTo: { select: assigneeSelect } },
  });

  if (!existing) {
    throw new AppError(404, 'Work order not found.');
  }

  if (actor.role === Role.OPERATOR) {
    assertOperatorUpdatePermissions(existing, input, actor);
  }

  const updateData: Prisma.WorkOrderUpdateInput = {};
  const auditEntries: Array<{ action: ActivityAction; details: string }> = [];

  if (input.orderNumber !== undefined && input.orderNumber !== existing.orderNumber) {
    const duplicate = await prisma.workOrder.findUnique({
      where: { orderNumber: input.orderNumber },
      select: { id: true },
    });
    if (duplicate) {
      throw new AppError(409, `Work order number "${input.orderNumber}" already exists.`);
    }
    updateData.orderNumber = input.orderNumber;
  }

  const generalChanges: string[] = [];
  if (input.title !== undefined && input.title !== existing.title) {
    updateData.title = input.title;
    generalChanges.push('title');
  }
  if (input.description !== undefined && input.description !== existing.description) {
    updateData.description = input.description;
    generalChanges.push('description');
  }
  if (input.priority !== undefined) {
    const parsedPriority = parsePriority(input.priority);
    if (!parsedPriority) {
      throw new AppError(400, 'Invalid priority value.');
    }
    if (parsedPriority !== existing.priority) {
      updateData.priority = parsedPriority;
      generalChanges.push(`priority (${PRIORITY_TO_API[parsedPriority]})`);
    }
  }
  if (input.dueDate !== undefined) {
    const nextDate = new Date(input.dueDate);
    if (nextDate.getTime() !== existing.dueDate.getTime()) {
      updateData.dueDate = nextDate;
      generalChanges.push('due date');
    }
  }
  if (updateData.orderNumber !== undefined) {
    generalChanges.push('order number');
  }

  if (generalChanges.length > 0) {
    auditEntries.push({
      action: ActivityAction.UPDATED,
      details: `Updated ${generalChanges.join(', ')}`,
    });
  }

  if (input.assignedToId !== undefined && input.assignedToId !== existing.assignedToId) {
    if (input.assignedToId === null) {
      updateData.assignedTo = { disconnect: true };
      auditEntries.push({
        action: ActivityAction.ASSIGNED,
        details: existing.assignedTo
          ? `Unassigned from ${existing.assignedTo.name}`
          : 'Cleared operator assignment',
      });
    } else {
      const operator = await validateOperatorExists(input.assignedToId);
      updateData.assignedTo = { connect: { id: operator.id } };
      auditEntries.push({
        action: ActivityAction.ASSIGNED,
        details: existing.assignedTo
          ? `Reassigned from ${existing.assignedTo.name} to ${operator.name}`
          : `Assigned to ${operator.name}`,
      });
    }
  }

  if (input.status !== undefined) {
    const parsedStatus = parseStatus(input.status);
    if (!parsedStatus) {
      throw new AppError(400, 'Invalid status value.');
    }
    if (parsedStatus !== existing.status || actor.role === Role.OPERATOR) {
      validateStatusChange(existing.status, parsedStatus);
      updateData.status = parsedStatus;
      auditEntries.push({
        action: ActivityAction.STATUS_CHANGED,
        details: `Status changed from ${STATUS_TO_API[existing.status]} to ${STATUS_TO_API[parsedStatus]}`,
      });
    }
  }

  if (Object.keys(updateData).length === 0) {
    return serializeWorkOrder(existing);
  }

  const updated = await prisma.$transaction(async (tx) => {
    const saved = await tx.workOrder.update({
      where: { id },
      data: updateData,
      include: { assignedTo: { select: assigneeSelect } },
    });

    for (const entry of auditEntries) {
      await tx.activityLog.create({
        data: {
          workOrderId: saved.id,
          orderNumber: saved.orderNumber,
          orderTitle: saved.title,
          actorId: actor.id,
          actorName: actor.name,
          action: entry.action,
          details: entry.details,
        },
      });
    }

    return saved;
  });

  emitWorkOrderChanged({
    type: 'UPDATED',
    workOrderId: updated.id,
    orderNumber: updated.orderNumber,
    assignedToId: updated.assignedToId,
    previousAssignedToId: existing.assignedToId,
    actorId: actor.id,
    actorName: actor.name,
  });

  return serializeWorkOrder(updated);
};

export const deleteWorkOrder = async (id: string, actor: AuthenticatedUser) => {
  const existing = await prisma.workOrder.findUnique({
    where: { id },
    select: {
      id: true,
      orderNumber: true,
      title: true,
      assignedToId: true,
    },
  });

  if (!existing) {
    throw new AppError(404, 'Work order not found.');
  }

  await prisma.$transaction(async (tx) => {
    // Delete first so FK onDelete: SetNull preserves historical logs for this order,
    // then append the DELETED audit entry with workOrderId: null.
    await tx.workOrder.delete({ where: { id } });

    await tx.activityLog.create({
      data: {
        workOrderId: null,
        orderNumber: existing.orderNumber,
        orderTitle: existing.title,
        actorId: actor.id,
        actorName: actor.name,
        action: ActivityAction.DELETED,
        details: `Deleted work order ${existing.orderNumber} (${existing.title})`,
      },
    });
  });

  emitWorkOrderChanged({
    type: 'DELETED',
    workOrderId: existing.id,
    orderNumber: existing.orderNumber,
    assignedToId: existing.assignedToId,
    actorId: actor.id,
    actorName: actor.name,
  });

  return { id: existing.id, orderNumber: existing.orderNumber };
};
