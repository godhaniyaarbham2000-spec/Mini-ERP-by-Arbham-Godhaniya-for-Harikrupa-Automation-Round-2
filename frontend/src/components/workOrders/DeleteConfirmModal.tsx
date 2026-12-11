import React from 'react';
import { WorkOrder } from '../../types/erp';
import { Button, Modal } from '../common';

interface DeleteConfirmModalProps {
  order: WorkOrder | null;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  order,
  deleting,
  onCancel,
  onConfirm,
}) => {
  return (
    <Modal
      isOpen={Boolean(order)}
      onClose={onCancel}
      title="Delete Work Order"
      subtitle="Audit history for this order will be preserved."
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-5">
        <p className="text-sm leading-relaxed text-slate-600">
          Are you sure you want to delete{' '}
          <span className="font-semibold text-slate-900">{order?.orderNumber}</span> (
          {order?.title})? This action cannot be undone, though its audit trail remains visible
          to Admins.
        </p>

        <div className="flex justify-end gap-2.5 pt-2">
          <Button variant="secondary" onClick={onCancel} disabled={deleting}>
            Cancel
          </Button>
          <Button variant="danger" loading={deleting} onClick={onConfirm}>
            Delete Order
          </Button>
        </div>
      </div>
    </Modal>
  );
};
