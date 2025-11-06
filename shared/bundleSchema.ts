import { z } from "zod";

// Field schema
const fieldSchema = z.object({
  order: z.number(),
  id: z.string(),
  label: z.string(),
  type: z.enum(["string", "number", "date", "datetime", "enum"]),
  format: z.string().optional(),
  nullable: z.boolean().optional(),
  options: z.array(z.string()).optional(),
});

// Input parameter schema
const inputSchema = z.object({
  param: z.string(),
  label: z.string(),
  type: z.enum(["string", "number", "enum"]),
  required: z.boolean(),
  options: z.array(z.string()).optional(),
});

// Data source schema
const dataSourceSchema = z.object({
  type: z.string(),
  schema: z.string().optional(),
  name: z.string(),
  returns: z.string().optional(),
  output_filename_pattern: z.string().optional(),
});

// Execution schema
const executionSchema = z.object({
  call_style: z.string(),
  csv: z.object({
    delimiter: z.string(),
    header: z.boolean(),
    quote: z.string(),
  }).optional(),
});

// Context schema
const contextSchema = z.object({
  category: z.object({
    value: z.string(),
    options: z.array(z.string()),
  }).optional(),
  purpose: z.object({
    value: z.string(),
    options: z.array(z.string()),
  }).optional(),
});

// Parameters schema
const parametersSchema = z.object({
  output_format: z.object({
    name: z.string().optional(),
    value: z.array(z.string()),
    options: z.array(z.string()),
  }).optional(),
  delivery_channel: z.object({
    value: z.array(z.string()),
    options: z.array(z.string()),
  }).optional(),
  data_depth: z.object({
    name: z.string().optional(),
    value: z.string(),
    options: z.array(z.string()),
  }).optional(),
  allowed_generation_time: z.object({
    value: z.string(),
    options: z.array(z.string()),
  }).optional(),
});

// Edge cases schema
const edgeCasesSchema = z.object({
  if_no_data_found: z.object({
    name: z.string().optional(),
    value: z.string(),
    options: z.array(z.string()),
  }).optional(),
  if_dataset_too_large: z.object({
    name: z.string().optional(),
    value: z.string(),
    options: z.array(z.string()),
  }).optional(),
});

// Acceptance schema
const acceptanceSchema = z.object({
  success_criteria: z.object({
    name: z.string().optional(),
    value: z.string(),
    options: z.array(z.string()),
  }).optional(),
});

// UI schema
const uiSchema = z.object({
  primary_filters: z.array(z.string()).optional(),
  export: z.array(z.string()).optional(),
  tabs: z.array(z.string()).optional(),
});

// Report schema
const reportSchema = z.object({
  report_id: z.string(),
  report_name: z.string(),
  category: z.string(),
  description: z.string(),
  data_source: dataSourceSchema,
  execution: executionSchema,
  context: contextSchema.optional(),
  parameters: parametersSchema.optional(),
  edge_cases: edgeCasesSchema.optional(),
  acceptance: acceptanceSchema.optional(),
  inputs: z.array(inputSchema),
  fields: z.array(fieldSchema),
  ui: uiSchema.optional(),
});

// Main bundle schema
export const reportBundleSchema = z.object({
  bundle_name: z.string(),
  version: z.string(),
  created_by: z.string(),
  created_date: z.string(),
  reports: z.array(reportSchema),
});

export type ReportBundle = z.infer<typeof reportBundleSchema>;
export type Report = z.infer<typeof reportSchema>;
export type Field = z.infer<typeof fieldSchema>;
export type Input = z.infer<typeof inputSchema>;
