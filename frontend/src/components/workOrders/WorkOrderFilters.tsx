import React from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { Button, Input, Select } from '../common';

interface WorkOrderFiltersProps {
  search: string;
  status: string;
  priority: string;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onPriorityChange: (value: string) => void;
  onReset: () => void;
}

const STATUS_OPTIONS = [
  { value: 'Pending', label: 'Pending' },
  { value: 'In Progress', label: 'In Progress' },
  { value: 'Completed', label: 'Completed' },
];

const PRIORITY_OPTIONS = [
  { value: 'High', label: 'High Priority' },
  { value: 'Medium', label: 'Medium Priority' },
  { value: 'Low', label: 'Low Priority' },
];

export const WorkOrderFilters: React.FC<WorkOrderFiltersProps> = ({
  search,
  status,
  priority,
  onSearchChange,
  onStatusChange,
  onPriorityChange,
  onReset,
}) => {
  const hasFilters = Boolean(search || status || priority);

  return (
    <div className="grid grid-cols-1 gap-3.5 border-b border-slate-100 bg-slate-50/70 px-6 py-4 sm:grid-cols-12">
      <div className="sm:col-span-5">
        <Input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by order #, title, or description..."
          leftIcon={<Search className="h-4 w-4" />}
          aria-label="Search work orders"
        />
      </div>
      <div className="sm:col-span-3">
        <Select
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
          options={STATUS_OPTIONS}
          placeholder="All Statuses"
          aria-label="Filter by status"
        />
      </div>
      <div className="sm:col-span-3">
        <Select
          value={priority}
          onChange={(e) => onPriorityChange(e.target.value)}
          options={PRIORITY_OPTIONS}
          placeholder="All Priorities"
          aria-label="Filter by priority"
        />
      </div>
      <div className="flex items-center sm:col-span-1">
        <Button
          variant="secondary"
          size="md"
          disabled={!hasFilters}
          onClick={onReset}
          className="w-full"
          title="Clear filters"
          icon={<RotateCcw className="h-3.5 w-3.5" />}
        >
          Reset
        </Button>
      </div>
    </div>
  );
};
