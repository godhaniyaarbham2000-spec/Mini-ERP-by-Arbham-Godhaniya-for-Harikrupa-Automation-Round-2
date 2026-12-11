import React, { useCallback, useEffect, useState } from 'react';
import { Download, Plus, RefreshCw } from 'lucide-react';
import { getApiErrorMessage } from '../api/client';
import { erpApi } from '../api/erpApi';
import { ActivityFeed } from '../components/activity/ActivityFeed';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  Pagination,
} from '../components/common';
import { SummaryCards } from '../components/dashboard/SummaryCards';
import { AppHeader } from '../components/layout/AppHeader';
import { DeleteConfirmModal } from '../components/workOrders/DeleteConfirmModal';
import { WorkOrderDetailModal } from '../components/workOrders/WorkOrderDetailModal';
import { WorkOrderFilters } from '../components/workOrders/WorkOrderFilters';
import { WorkOrderFormModal } from '../components/workOrders/WorkOrderFormModal';
import { WorkOrderTable } from '../components/workOrders/WorkOrderTable';
import { useAuth } from '../context/AuthContext';
import { useSocket, WorkOrderSocketEvent } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import {
  ActivityLogEntry,
  DashboardSummary,
  OperatorOption,
  PaginationMeta,
  WorkOrder,
  WorkOrderStatus,
} from '../types/erp';

const DEFAULT_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 8,
  total: 0,
  totalPages: 1,
};

const exportOrdersToCsv = (orders: WorkOrder[]) => {
  const headers = [
    'Order Number',
    'Title',
    'Priority',
    'Status',
    'Assigned Operator',
    'Due Date',
    'Overdue',
  ];
  const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
  const rows = orders.map((o) =>
    [
      o.orderNumber,
      o.title,
      o.priority,
      o.status,
      o.assignedTo?.name ?? 'Unassigned',
      o.dueDate.slice(0, 10),
      o.isOverdue ? 'Yes' : 'No',
    ]
      .map(escape)
      .join(',')
  );

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `work-orders-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { socket, isConnected } = useSocket();
  const { showToast } = useToast();

  const isAdmin = user?.role === 'ADMIN';

  // Filters & pagination
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [page, setPage] = useState(1);

  // Data states
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(true);

  const [orders, setOrders] = useState<WorkOrder[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>(DEFAULT_PAGINATION);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  const [activity, setActivity] = useState<ActivityLogEntry[]>([]);
  const [activityLoading, setActivityLoading] = useState(false);
  const [activityError, setActivityError] = useState<string | null>(null);

  const [operators, setOperators] = useState<OperatorOption[]>([]);

  // Modal & action states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<WorkOrder | null>(null);
  const [viewingOrder, setViewingOrder] = useState<WorkOrder | null>(null);
  const [deletingOrder, setDeletingOrder] = useState<WorkOrder | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  // Debounce search input
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const fetchDashboard = useCallback(async () => {
    setSummaryLoading(true);
    try {
      const data = await erpApi.getDashboard();
      setSummary(data);
    } catch {
      // Dashboard errors surface alongside list errors if backend is unreachable
    } finally {
      setSummaryLoading(false);
    }
  }, []);

  const fetchOrders = useCallback(async () => {
    setOrdersLoading(true);
    setOrdersError(null);
    try {
      const res = await erpApi.getWorkOrders({
        page,
        limit: 8,
        search: debouncedSearch,
        status: statusFilter,
        priority: priorityFilter,
      });
      setOrders(res.items);
      setPagination(res.pagination);
    } catch (err) {
      setOrdersError(getApiErrorMessage(err, 'Failed to load work orders.'));
    } finally {
      setOrdersLoading(false);
    }
  }, [page, debouncedSearch, statusFilter, priorityFilter]);

  const fetchActivity = useCallback(async () => {
    if (!isAdmin) return;
    setActivityLoading(true);
    setActivityError(null);
    try {
      const entries = await erpApi.getActivity(10);
      setActivity(entries);
    } catch (err) {
      setActivityError(getApiErrorMessage(err, 'Failed to load activity feed.'));
    } finally {
      setActivityLoading(false);
    }
  }, [isAdmin]);

  const refreshAll = useCallback(() => {
    fetchDashboard();
    fetchOrders();
    if (isAdmin) fetchActivity();
  }, [fetchDashboard, fetchOrders, fetchActivity, isAdmin]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    fetchDashboard();
    if (isAdmin) {
      fetchActivity();
      erpApi
        .getOperators()
        .then(setOperators)
        .catch(() => {});
    }
  }, [fetchDashboard, fetchActivity, isAdmin]);

  // Real-time Socket.IO sync across sessions
  useEffect(() => {
    if (!socket) return;

    const handleWorkOrderChanged = (event: WorkOrderSocketEvent) => {
      refreshAll();
      if (user && event.actorId !== user.id) {
        showToast(
          `Live update: ${event.orderNumber} ${event.type.toLowerCase()} by ${event.actorName}`,
          'info'
        );
      }
    };

    socket.on('workOrder:changed', handleWorkOrderChanged);
    return () => {
      socket.off('workOrder:changed', handleWorkOrderChanged);
    };
  }, [socket, refreshAll, user, showToast]);

  // Safety fallback polling (<10s requirement) only if WebSocket is disconnected
  useEffect(() => {
    if (isConnected) return;
    const interval = window.setInterval(() => {
      refreshAll();
    }, 8000);
    return () => window.clearInterval(interval);
  }, [isConnected, refreshAll]);

  const handleAdvanceStatus = async (order: WorkOrder, nextStatus: WorkOrderStatus) => {
    setUpdatingOrderId(order.id);
    try {
      await erpApi.updateWorkOrder(order.id, { status: nextStatus });
      showToast(`${order.orderNumber} moved to ${nextStatus}.`, 'success');
      refreshAll();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to update status.'), 'error');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingOrder) return;
    setDeletingBusy(true);
    try {
      await erpApi.deleteWorkOrder(deletingOrder.id);
      showToast(`Deleted work order ${deletingOrder.orderNumber}.`, 'success');
      setDeletingOrder(null);
      refreshAll();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to delete work order.'), 'error');
    } finally {
      setDeletingBusy(false);
    }
  };

  const resetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('');
    setPriorityFilter('');
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <AppHeader />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <SummaryCards summary={summary} loading={summaryLoading} />

        <div className={`grid grid-cols-1 gap-6 ${isAdmin ? 'xl:grid-cols-12' : ''}`}>
          <div className={isAdmin ? 'xl:col-span-8' : ''}>
            <Card
              title={isAdmin ? 'All Work Orders' : 'My Assigned Work Orders'}
              subtitle={
                isAdmin
                  ? 'Create, assign, filter, edit, and monitor plant work orders'
                  : 'View your assigned work orders and advance progress sequentially'
              }
              noPadding
              action={
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={refreshAll}
                    icon={<RefreshCw className="h-3.5 w-3.5" />}
                  >
                    Refresh
                  </Button>
                  {orders.length > 0 && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => exportOrdersToCsv(orders)}
                      icon={<Download className="h-3.5 w-3.5" />}
                    >
                      CSV
                    </Button>
                  )}
                  {isAdmin && (
                    <Button
                      size="sm"
                      onClick={() => {
                        setEditingOrder(null);
                        setIsFormOpen(true);
                      }}
                      icon={<Plus className="h-4 w-4" />}
                    >
                      New Work Order
                    </Button>
                  )}
                </div>
              }
            >
              <WorkOrderFilters
                search={searchInput}
                status={statusFilter}
                priority={priorityFilter}
                onSearchChange={setSearchInput}
                onStatusChange={(val) => {
                  setStatusFilter(val);
                  setPage(1);
                }}
                onPriorityChange={(val) => {
                  setPriorityFilter(val);
                  setPage(1);
                }}
                onReset={resetFilters}
              />

              {ordersLoading && orders.length === 0 ? (
                <LoadingState message="Loading work orders..." />
              ) : ordersError ? (
                <ErrorState message={ordersError} onRetry={fetchOrders} />
              ) : orders.length === 0 ? (
                <EmptyState
                  title="No work orders found"
                  description={
                    debouncedSearch || statusFilter || priorityFilter
                      ? 'No work orders match your active search or filters.'
                      : isAdmin
                        ? 'Create your first work order to get started.'
                        : 'You currently have no work orders assigned to you.'
                  }
                  action={
                    debouncedSearch || statusFilter || priorityFilter ? (
                      <Button variant="secondary" size="sm" onClick={resetFilters}>
                        Clear Filters
                      </Button>
                    ) : undefined
                  }
                />
              ) : (
                <>
                  <WorkOrderTable
                    orders={orders}
                    role={user!.role}
                    updatingId={updatingOrderId}
                    onView={setViewingOrder}
                    onEdit={(order) => {
                      setEditingOrder(order);
                      setIsFormOpen(true);
                    }}
                    onDelete={setDeletingOrder}
                    onAdvanceStatus={handleAdvanceStatus}
                  />
                  <Pagination pagination={pagination} onPageChange={setPage} />
                </>
              )}
            </Card>
          </div>

          {isAdmin && (
            <div className="xl:col-span-4">
              <ActivityFeed
                entries={activity}
                loading={activityLoading}
                error={activityError}
                onRetry={fetchActivity}
              />
            </div>
          )}
        </div>
      </main>

      {isAdmin && (
        <WorkOrderFormModal
          isOpen={isFormOpen}
          onClose={() => {
            setIsFormOpen(false);
            setEditingOrder(null);
          }}
          editingOrder={editingOrder}
          operators={operators}
          onSaved={refreshAll}
        />
      )}

      <WorkOrderDetailModal
        order={viewingOrder}
        onClose={() => setViewingOrder(null)}
      />

      <DeleteConfirmModal
        order={deletingOrder}
        deleting={deletingBusy}
        onCancel={() => setDeletingOrder(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};
