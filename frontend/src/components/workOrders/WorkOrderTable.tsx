import React from 'react';
import {
  ArrowRight,
  CalendarClock,
  Check,
  Eye,
  Pencil,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { UserRole, WorkOrder, WorkOrderStatus } from '../../types/erp';
import { Badge, Button, getPriorityTone, getStatusTone } from '../common';

interface WorkOrderTableProps {
  orders: WorkOrder[];
  role: UserRole;
  updatingId: string | null;
  onView: (order: WorkOrder) => void;
  onEdit: (order: WorkOrder) => void;
  onDelete: (order: WorkOrder) => void;
  onAdvanceStatus: (order: WorkOrder, nextStatus: WorkOrderStatus) => void;
}

const NEXT_STATUS_ACTION: Record<
  WorkOrderStatus,
  { next: WorkOrderStatus; label: string } | null
> = {
  Pending: { next: 'In Progress', label: 'Start Work' },
  'In Progress': { next: 'Completed', label: 'Mark Completed' },
  Completed: null,
};

const formatDate = (iso: string) => {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const WorkOrderTable: React.FC<WorkOrderTableProps> = ({
  orders,
  role,
  updatingId,
  onView,
  onEdit,
  onDelete,
  onAdvanceStatus,
}) => {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
          <tr>
            <th className="px-6 py-4">Order</th>
            <th className="px-5 py-4">Priority</th>
            <th className="px-5 py-4">Status</th>
            <th className="px-5 py-4">Assigned Operator</th>
            <th className="px-5 py-4">Due Date</th>
            <th className="px-6 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {orders.map((order) => {
            const transition = NEXT_STATUS_ACTION[order.status];
            const isUpdating = updatingId === order.id;

            return (
              <tr key={order.id} className="transition hover:bg-slate-50/80">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-indigo-700">
                      {order.orderNumber}
                    </span>
                    {order.isOverdue && <Badge tone="rose">Overdue</Badge>}
                  </div>
                  <div className="mt-1 font-semibold text-slate-900">{order.title}</div>
                  <p className="mt-0.5 line-clamp-1 max-w-xl text-xs text-slate-500">
                    {order.description}
                  </p>
                </td>

                <td className="px-5 py-4 whitespace-nowrap">
                  <Badge tone={getPriorityTone(order.priority)}>{order.priority}</Badge>
                </td>

                <td className="px-5 py-4 whitespace-nowrap">
                  <Badge tone={getStatusTone(order.status)}>{order.status}</Badge>
                </td>

                <td className="px-5 py-4 whitespace-nowrap">
                  {order.assignedTo ? (
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-700">
                      <UserCheck className="h-4 w-4 text-slate-400" />
                      {order.assignedTo.name}
                    </div>
                  ) : (
                    <span className="text-xs italic text-slate-400">Unassigned</span>
                  )}
                </td>

                <td className="px-5 py-4 whitespace-nowrap">
                  <div
                    className={`flex items-center gap-2 text-xs font-medium ${
                      order.isOverdue ? 'text-rose-600' : 'text-slate-700'
                    }`}
                  >
                    <CalendarClock className="h-4 w-4" />
                    {formatDate(order.dueDate)}
                  </div>
                </td>

                <td className="px-6 py-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center justify-end gap-2.5">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onView(order)}
                      title="View details"
                      icon={<Eye className="h-3.5 w-3.5" />}
                    >
                      View
                    </Button>

                    {role === 'OPERATOR' && transition && (
                      <Button
                        variant={transition.next === 'Completed' ? 'success' : 'primary'}
                        size="sm"
                        loading={isUpdating}
                        onClick={() => onAdvanceStatus(order, transition.next)}
                        icon={<ArrowRight className="h-3.5 w-3.5" />}
                      >
                        {transition.label}
                      </Button>
                    )}

                    {role === 'OPERATOR' && !transition && (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700">
                        <Check className="h-3.5 w-3.5" />
                        Done
                      </span>
                    )}

                    {role === 'ADMIN' && (
                      <>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => onEdit(order)}
                          icon={<Pencil className="h-3.5 w-3.5" />}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => onDelete(order)}
                          icon={<Trash2 className="h-3.5 w-3.5" />}
                        >
                          Delete
                        </Button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
