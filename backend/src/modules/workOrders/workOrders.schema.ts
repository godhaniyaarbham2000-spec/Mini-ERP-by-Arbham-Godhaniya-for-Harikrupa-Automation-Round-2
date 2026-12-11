import { z } from 'zod';
import { parsePriority, parseStatus } from '../../utils/workOrderEnums';

const isValidDateInput = (value: string): boolean => {
  const trimmed = value.trim();
  if (!trimmed) return false;
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return false;

  // Guard against calendar overflows such as 2026-02-31
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (dateOnlyMatch) {
    const [, y, m, d] = dateOnlyMatch;
    return (
      parsed.getUTCFullYear() === Number(y) &&
      parsed.getUTCMonth() + 1 === Number(m) &&
      parsed.getUTCDate() === Number(d)
    );
  }

  return true;
};

const prioritySchema = z
  .string()
  .trim()
  .refine((val) => parsePriority(val) !== null, {
    message: 'Priority must be Low, Medium, or High',
  });

const statusSchema = z
  .string()
  .trim()
  .refine((val) => parseStatus(val) !== null, {
    message: 'Status must be Pending, In Progress, or Completed',
  });

const dueDateSchema = z
  .string()
  .trim()
  .refine(isValidDateInput, {
    message: 'Due date must be a valid calendar date (e.g. YYYY-MM-DD)',
  });

export const createWorkOrderSchema = z.object({
  orderNumber: z
    .string()
    .trim()
    .min(2, 'Order number must be at least 2 characters')
    .max(40, 'Order number must not exceed 40 characters'),
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(120, 'Title must not exceed 120 characters'),
  description: z
    .string()
    .trim()
    .min(3, 'Description must be at least 3 characters')
    .max(2000, 'Description must not exceed 2000 characters'),
  priority: prioritySchema.default('Medium'),
  status: statusSchema.optional(),
  dueDate: dueDateSchema,
  assignedToId: z.string().uuid('Assigned operator ID must be a valid UUID').nullable().optional(),
});

export const updateWorkOrderSchema = z
  .object({
    orderNumber: z
      .string()
      .trim()
      .min(2, 'Order number must be at least 2 characters')
      .max(40, 'Order number must not exceed 40 characters')
      .optional(),
    title: z
      .string()
      .trim()
      .min(3, 'Title must be at least 3 characters')
      .max(120, 'Title must not exceed 120 characters')
      .optional(),
    description: z
      .string()
      .trim()
      .min(3, 'Description must be at least 3 characters')
      .max(2000, 'Description must not exceed 2000 characters')
      .optional(),
    priority: prioritySchema.optional(),
    status: statusSchema.optional(),
    dueDate: dueDateSchema.optional(),
    assignedToId: z
      .string()
      .uuid('Assigned operator ID must be a valid UUID')
      .nullable()
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export const listWorkOrdersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(8),
  search: z.string().trim().optional(),
  status: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || parseStatus(val) !== null, {
      message: 'Invalid status filter',
    }),
  priority: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || parsePriority(val) !== null, {
      message: 'Invalid priority filter',
    }),
});

export const workOrderIdParamSchema = z.object({
  id: z.string().uuid('Work order ID must be a valid UUID'),
});

export type CreateWorkOrderInput = z.infer<typeof createWorkOrderSchema>;
export type UpdateWorkOrderInput = z.infer<typeof updateWorkOrderSchema>;
export type ListWorkOrdersQuery = z.infer<typeof listWorkOrdersQuerySchema>;
