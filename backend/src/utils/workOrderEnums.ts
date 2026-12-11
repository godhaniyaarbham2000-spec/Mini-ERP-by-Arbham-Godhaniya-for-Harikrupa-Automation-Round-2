import { Priority, WorkOrderStatus } from '@prisma/client';

export const PRIORITY_TO_API: Record<Priority, 'Low' | 'Medium' | 'High'> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
};

export const API_TO_PRIORITY: Record<string, Priority> = {
  low: Priority.LOW,
  medium: Priority.MEDIUM,
  high: Priority.HIGH,
};

export const STATUS_TO_API: Record<WorkOrderStatus, 'Pending' | 'In Progress' | 'Completed'> = {
  PENDING: 'Pending',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
};

export const API_TO_STATUS: Record<string, WorkOrderStatus> = {
  pending: WorkOrderStatus.PENDING,
  'in progress': WorkOrderStatus.IN_PROGRESS,
  in_progress: WorkOrderStatus.IN_PROGRESS,
  completed: WorkOrderStatus.COMPLETED,
};

const ALLOWED_TRANSITIONS: Record<WorkOrderStatus, WorkOrderStatus[]> = {
  [WorkOrderStatus.PENDING]: [WorkOrderStatus.IN_PROGRESS],
  [WorkOrderStatus.IN_PROGRESS]: [WorkOrderStatus.COMPLETED],
  [WorkOrderStatus.COMPLETED]: [],
};

export const parsePriority = (value: string): Priority | null => {
  return API_TO_PRIORITY[value.trim().toLowerCase()] ?? null;
};

export const parseStatus = (value: string): WorkOrderStatus | null => {
  return API_TO_STATUS[value.trim().toLowerCase()] ?? null;
};

export const canTransitionStatus = (from: WorkOrderStatus, to: WorkOrderStatus): boolean => {
  return ALLOWED_TRANSITIONS[from].includes(to);
};

export const getNextAllowedStatus = (from: WorkOrderStatus): WorkOrderStatus | null => {
  return ALLOWED_TRANSITIONS[from][0] ?? null;
};
