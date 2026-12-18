const z = require('zod');

const SEVERITIES = ['low', 'medium', 'high', 'critical'];
const STATUSES = ['open', 'investigating', 'resolved'];

const createIncidentSchema = z.object({
  title: z.string({ error: 'Title must be a string' })
    .trim()
    .min(1, { error: 'Title is required' })
    .max(120, { error: 'Title must be at most 120 characters' }),
  description: z.string({ error: 'Description must be a string' })
    .trim()
    .min(1, { error: 'Description is required' })
    .max(1000, { error: 'Description must be at most 1000 characters' }),
  service: z.string({ error: 'Service must be a string' })
    .trim()
    .min(1, { error: 'Service is required' })
    .max(60, { error: 'Service must be at most 60 characters' }),
  severity: z.enum(SEVERITIES, { error: 'Invalid severity' }).optional(),
  status: z.enum(STATUSES, { error: 'Invalid status' }).optional(),
  assignee: z.string({ error: 'Assignee must be a string' })
    .trim()
    .max(60, { error: 'Assignee must be at most 60 characters' })
    .optional(),
});

const updateIncidentSchema = z.object({
  title: z.string({ error: 'Title must be a string' }).trim().min(1).max(120).optional(),
  description: z.string({ error: 'Description must be a string' }).trim().min(1).max(1000).optional(),
  service: z.string({ error: 'Service must be a string' }).trim().min(1).max(60).optional(),
  severity: z.enum(SEVERITIES, { error: 'Invalid severity' }).optional(),
  status: z.enum(STATUSES, { error: 'Invalid status' }).optional(),
  assignee: z.string({ error: 'Assignee must be a string' }).trim().max(60).optional(),
}).refine((data) => Object.keys(data).length > 0, {
  error: 'At least one field must be provided',
});

const addNoteSchema = z.object({
  author: z.string({ error: 'Author must be a string' })
    .trim()
    .min(1, { error: 'Author is required' })
    .max(60, { error: 'Author must be at most 60 characters' }),
  body: z.string({ error: 'Body must be a string' })
    .trim()
    .min(1, { error: 'Body is required' })
    .max(500, { error: 'Body must be at most 500 characters' }),
});

module.exports = {
  createIncidentSchema,
  updateIncidentSchema,
  addNoteSchema,
  SEVERITIES,
  STATUSES,
};