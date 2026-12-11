export type UserRole = 'ADMIN' | 'OPERATOR';

export type WorkOrderPriority = 'Low' | 'Medium' | 'High';
export type WorkOrderStatus = 'Pending' | 'In Progress' | 'Completed';

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  role: UserRole;
}

export interface OperatorOption {
  id: string;
  name: string;
  username: string;
  email: string;
}

export interface WorkOrder {
  id: string;
  orderNumber: string;
  title: string;
  description: string;
  priority: WorkOrderPriority;
  status: WorkOrderStatus;
  dueDate: string;
  isOverdue: boolean;
  assignedToId: string | null;
  assignedTo: OperatorOption | null;
  createdById: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface WorkOrderListResponse {
  items: WorkOrder[];
  pagination: PaginationMeta;
}

export interface DashboardSummary {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  overdue: number;
  byPriority: {
    low: number;
    medium: number;
    high: number;
  };
}

export type ActivityAction = 'CREATED' | 'UPDATED' | 'ASSIGNED' | 'STATUS_CHANGED' | 'DELETED';

export interface ActivityLogEntry {
  id: string;
  workOrderId: string | null;
  orderNumber: string;
  orderTitle: string;
  actorId: string;
  actorName: string;
  action: ActivityAction;
  details: string;
  createdAt: string;
}
