import React, { useEffect, useState } from 'react';
import { getApiErrorMessage } from '../../api/client';
import { CreateWorkOrderPayload, erpApi, UpdateWorkOrderPayload } from '../../api/erpApi';
import { useToast } from '../../context/ToastContext';
import {
  OperatorOption,
  WorkOrder,
  WorkOrderPriority,
  WorkOrderStatus,
} from '../../types/erp';
import { Button, Input, Modal, Select, Textarea } from '../common';

interface WorkOrderFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingOrder: WorkOrder | null;
  operators: OperatorOption[];
  onSaved: () => void;
}

const PRIORITY_OPTIONS = [
  { value: 'Low', label: 'Low' },
  { value: 'Medium', label: 'Medium' },
  { value: 'High', label: 'High' },
];

const getNextAllowedStatuses = (current: WorkOrderStatus): WorkOrderStatus[] => {
  if (current === 'Pending') return ['Pending', 'In Progress'];
  if (current === 'In Progress') return ['In Progress', 'Completed'];
  return ['Completed'];
};

export const WorkOrderFormModal: React.FC<WorkOrderFormModalProps> = ({
  isOpen,
  onClose,
  editingOrder,
  operators,
  onSaved,
}) => {
  const { showToast } = useToast();
  const [orderNumber, setOrderNumber] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<WorkOrderPriority>('Medium');
  const [status, setStatus] = useState<WorkOrderStatus>('Pending');
  const [dueDate, setDueDate] = useState('');
  const [assignedToId, setAssignedToId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setFormError(null);
    if (editingOrder) {
      setOrderNumber(editingOrder.orderNumber);
      setTitle(editingOrder.title);
      setDescription(editingOrder.description);
      setPriority(editingOrder.priority);
      setStatus(editingOrder.status);
      setDueDate(editingOrder.dueDate.slice(0, 10));
      setAssignedToId(editingOrder.assignedToId ?? '');
    } else {
      const defaultDate = new Date();
      defaultDate.setDate(defaultDate.getDate() + 3);
      setOrderNumber('');
      setTitle('');
      setDescription('');
      setPriority('Medium');
      setStatus('Pending');
      setDueDate(defaultDate.toISOString().slice(0, 10));
      setAssignedToId('');
    }
  }, [isOpen, editingOrder]);

  const operatorOptions = operators.map((op) => ({
    value: op.id,
    label: `${op.name} (@${op.username})`,
  }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignedToId) {
      setFormError('Please select an operator to assign this work order.');
      return;
    }

    setFormError(null);
    setSubmitting(true);

    try {
      if (editingOrder) {
        const payload: UpdateWorkOrderPayload = {
          orderNumber: orderNumber.trim(),
          title: title.trim(),
          description: description.trim(),
          priority,
          dueDate,
          assignedToId,
        };
        if (status !== editingOrder.status) {
          payload.status = status;
        }
        await erpApi.updateWorkOrder(editingOrder.id, payload);
        showToast(`Work order ${orderNumber.trim()} updated.`, 'success');
      } else {
        const payload: CreateWorkOrderPayload = {
          orderNumber: orderNumber.trim(),
          title: title.trim(),
          description: description.trim(),
          priority,
          dueDate,
          assignedToId,
        };
        await erpApi.createWorkOrder(payload);
        showToast(`Work order ${orderNumber.trim()} created.`, 'success');
      }

      onSaved();
      onClose();
    } catch (err) {
      const message = getApiErrorMessage(err, 'Failed to save work order.');
      setFormError(message);
      showToast(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidthClass="max-w-3xl"
      title={editingOrder ? `Edit ${editingOrder.orderNumber}` : 'Create Work Order'}
      subtitle={
        editingOrder
          ? 'Update details, reassign operator, or advance status.'
          : 'Schedule a new manufacturing work order and assign an operator.'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {formError && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Order Number *"
            name="orderNumber"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="e.g. WO-1020"
            required
          />
          <Select
            label="Priority *"
            name="priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as WorkOrderPriority)}
            options={PRIORITY_OPTIONS}
            required
          />
        </div>

        <Input
          label="Title *"
          name="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Hydraulic Press Valve Inspection"
          required
        />

        <Textarea
          label="Description (Optional)"
          name="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional instructions, specs, or safety notes..."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Due Date *"
            name="dueDate"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            required
          />
          <Select
            label="Assign Operator *"
            name="assignedToId"
            value={assignedToId}
            onChange={(e) => setAssignedToId(e.target.value)}
            options={operatorOptions}
            placeholder="Select an operator..."
            required
          />
        </div>

        {editingOrder && (
          <Select
            label="Status (Forward-Only Workflow)"
            name="status"
            value={status}
            onChange={(e) => setStatus(e.target.value as WorkOrderStatus)}
            options={getNextAllowedStatuses(editingOrder.status).map((s) => ({
              value: s,
              label: s,
            }))}
          />
        )}

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {editingOrder ? 'Save Changes' : 'Create Work Order'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
