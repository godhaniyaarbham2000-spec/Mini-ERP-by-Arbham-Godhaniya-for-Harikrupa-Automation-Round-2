import {
  ActivityLogEntry,
  DashboardSummary,
  OperatorOption,
  PaginationMeta,
  User,
  WorkOrder,
  WorkOrderListResponse,
  WorkOrderPriority,
  WorkOrderStatus,
} from '../types/erp';
import { apiClient } from './client';

export interface LoginPayload {
  username: string;
  password: string;
}

export interface WorkOrderFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  priority?: string;
}

export interface CreateWorkOrderPayload {
  orderNumber: string;
  title: string;
  description: string;
  priority: WorkOrderPriority;
  dueDate: string;
  assignedToId: string | null;
}

export interface UpdateWorkOrderPayload {
  orderNumber?: string;
  title?: string;
  description?: string;
  priority?: WorkOrderPriority;
  status?: WorkOrderStatus;
  dueDate?: string;
  assignedToId?: string | null;
}

export const erpApi = {
  async login(payload: LoginPayload): Promise<{ token: string; user: User }> {
    const res = await apiClient.post('/api/auth/login', payload);
    return res.data.data;
  },

  async getMe(): Promise<{ user: User }> {
    const res = await apiClient.get('/api/auth/me');
    return res.data.data;
  },

  async getOperators(): Promise<OperatorOption[]> {
    const res = await apiClient.get('/api/users/operators');
    return res.data.data;
  },

  async getDashboard(): Promise<DashboardSummary> {
    const res = await apiClient.get('/api/dashboard');
    return res.data.data;
  },

  async getWorkOrders(filters: WorkOrderFilters): Promise<WorkOrderListResponse> {
    const params: Record<string, string | number> = {
      page: filters.page ?? 1,
      limit: filters.limit ?? 8,
    };
    if (filters.search?.trim()) params.search = filters.search.trim();
    if (filters.status) params.status = filters.status;
    if (filters.priority) params.priority = filters.priority;

    const res = await apiClient.get('/api/work-orders', { params });
    return res.data.data;
  },

  async createWorkOrder(payload: CreateWorkOrderPayload): Promise<WorkOrder> {
    const res = await apiClient.post('/api/work-orders', payload);
    return res.data.data;
  },

  async updateWorkOrder(id: string, payload: UpdateWorkOrderPayload): Promise<WorkOrder> {
    const res = await apiClient.patch(`/api/work-orders/${id}`, payload);
    return res.data.data;
  },

  async deleteWorkOrder(id: string): Promise<void> {
    await apiClient.delete(`/api/work-orders/${id}`);
  },

  async getActivity(params?: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<{ items: ActivityLogEntry[]; pagination: PaginationMeta }> {
    const page = params?.page ?? 1;
    const limit = params?.limit ?? 10;
    const query: Record<string, string | number> = { page, limit };
    if (params?.search?.trim()) query.search = params.search.trim();
    const res = await apiClient.get('/api/activity', { params: query });
    const items = Array.isArray(res.data?.data) ? res.data.data : [];
    const pagination: PaginationMeta = res.data?.pagination ?? {
      page,
      limit,
      total: items.length,
      totalPages: 1,
    };
    return { items, pagination };
  },
};
