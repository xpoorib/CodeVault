import { z } from 'zod';

export const workspaceIdSchema = z.string().uuid();
export const workspaceColorSchema = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, 'Use a six-digit hex color.');
export const workspaceNameSchema = z.string().trim().min(1).max(80);
export const workspaceDescriptionSchema = z.string().trim().max(240);

export const createWorkspaceSchema = z
  .object({
    name: workspaceNameSchema,
    description: workspaceDescriptionSchema.optional(),
    color: workspaceColorSchema.optional(),
  })
  .strict();

export const updateWorkspaceSchema = z
  .object({
    id: workspaceIdSchema,
    name: workspaceNameSchema.optional(),
    description: workspaceDescriptionSchema.optional(),
    color: workspaceColorSchema.optional(),
  })
  .strict()
  .refine(
    (input) =>
      input.name !== undefined ||
      input.description !== undefined ||
      input.color !== undefined,
    'At least one workspace field must be provided.',
  );

export const workspaceIdInputSchema = z
  .object({ id: workspaceIdSchema })
  .strict();

export const startupWorkspaceInputSchema = z
  .object({ id: workspaceIdSchema.nullable() })
  .strict();

export const noInputSchema = z.undefined();
