import { Priority, Prisma, Role, WorkOrderStatus } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AuthenticatedUser } from '../../types/express';

export const getDashboardSummary = async (actor: AuthenticatedUser) => {
  const scopeWhere: Prisma.WorkOrderWhereInput =
    actor.role === Role.OPERATOR ? { assignedToId: actor.id } : {};

  const now = new Date();

  const [statusGroups, priorityGroups, overdueCount] = await Promise.all([
    prisma.workOrder.groupBy({
      by: ['status'],
      where: scopeWhere,
      _count: { _all: true },
    }),
    prisma.workOrder.groupBy({
      by: ['priority'],
      where: scopeWhere,
      _count: { _all: true },
    }),
    prisma.workOrder.count({
      where: {
        ...scopeWhere,
        status: { not: WorkOrderStatus.COMPLETED },
        dueDate: { lt: now },
      },
    }),
  ]);

  const statusMap = new Map<WorkOrderStatus, number>();
  for (const row of statusGroups) {
    statusMap.set(row.status, row._count._all);
  }

  const priorityMap = new Map<Priority, number>();
  for (const row of priorityGroups) {
    priorityMap.set(row.priority, row._count._all);
  }

  const pending = statusMap.get(WorkOrderStatus.PENDING) ?? 0;
  const inProgress = statusMap.get(WorkOrderStatus.IN_PROGRESS) ?? 0;
  const completed = statusMap.get(WorkOrderStatus.COMPLETED) ?? 0;

  return {
    total: pending + inProgress + completed,
    pending,
    inProgress,
    completed,
    overdue: overdueCount,
    byPriority: {
      low: priorityMap.get(Priority.LOW) ?? 0,
      medium: priorityMap.get(Priority.MEDIUM) ?? 0,
      high: priorityMap.get(Priority.HIGH) ?? 0,
    },
  };
};
