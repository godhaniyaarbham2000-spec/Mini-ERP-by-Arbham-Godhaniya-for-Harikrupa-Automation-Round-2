import React from 'react';
import { WorkOrder } from '../../types/erp';
import { Badge, Button, getPriorityTone, getStatusTone, Modal } from '../common';

interface WorkOrderDetailModalProps {
  order: WorkOrder | null;
  onClose: () => void;
}

export const WorkOrderDetailModal: React.FC<WorkOrderDetailModalProps> = ({
  order,
  onClose,
}) => {
  if (!order) return null;

  return (
    <Modal
      isOpen={Boolean(order)}
      onClose={onClose}
      maxWidthClass="max-w-3xl"
      title={`${order.orderNumber} — ${order.title}`}
      subtitle="Work order specification & timestamps"
    >
      <div className="space-y-5 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={getStatusTone(order.status)}>{order.status}</Badge>
          <Badge tone={getPriorityTone(order.priority)}>{order.priority} Priority</Badge>
          {order.isOverdue && <Badge tone="rose">Overdue</Badge>}
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Description
          </h4>
          <p className="mt-1 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-slate-700">
            {order.description ? (
              order.description
            ) : (
              <span className="italic text-slate-400">No additional instructions provided.</span>
            )}
          </p>
        </div>

        <dl className="grid grid-cols-1 gap-3 rounded-lg border border-slate-100 p-3.5 text-xs sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">Assigned Operator</dt>
            <dd className="mt-0.5 font-medium text-slate-900">
              {order.assignedTo
                ? `${order.assignedTo.name} (@${order.assignedTo.username})`
                : 'Unassigned'}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Due Date</dt>
            <dd
              className={`mt-0.5 font-medium ${
                order.isOverdue ? 'text-rose-600' : 'text-slate-900'
              }`}
            >
              {new Date(order.dueDate).toLocaleDateString()}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Created At</dt>
            <dd className="mt-0.5 text-slate-700">
              {new Date(order.createdAt).toLocaleString()}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Last Updated</dt>
            <dd className="mt-0.5 text-slate-700">
              {new Date(order.updatedAt).toLocaleString()}
            </dd>
          </div>
        </dl>

        <div className="flex justify-end pt-2">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};
