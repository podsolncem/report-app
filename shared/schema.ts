import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Table Cell Schema for complex tables
export const tableCellSchema = z.object({
  row: z.number(),
  col: z.number(),
  rowspan: z.number().default(1),
  colspan: z.number().default(1),
  content: z.string().default(''),
  bgColor: z.string().optional(),
  type: z.enum(['header', 'data', 'total']).default('data'),
  fieldBinding: z.string().optional(),
  formula: z.string().optional(),
});

export type TableCell = z.infer<typeof tableCellSchema>;

// Table Structure Schema
export const tableStructureSchema = z.object({
  rows: z.number(),
  cols: z.number(),
  cells: z.array(tableCellSchema),
});

export type TableStructure = z.infer<typeof tableStructureSchema>;

// Report Layout Element Types
export const reportElementSchema = z.object({
  id: z.string(),
  type: z.enum(['header', 'table', 'chart', 'footer', 'text']),
  label: z.string(),
  fields: z.array(z.object({
    name: z.string(),
    dataType: z.string(),
    formula: z.string().optional(),
    source: z.string().optional(),
    description: z.string().optional(),
  })).optional(),
  chartType: z.string().optional(),
  position: z.number(),
  tableStructure: tableStructureSchema.optional(),
});

export type ReportElement = z.infer<typeof reportElementSchema>;

// Consultation Session Schema
export const consultationSchema = z.object({
  id: z.string(),
  reportType: z.enum(['new', 'existing']),
  workstations: z.array(z.string()),
  reportTitle: z.string(),
  reportPurpose: z.string().optional(),
  outputFormats: z.array(z.string()),
  dataSources: z.string().optional(),
  parameters: z.string().optional(),
  layoutElements: z.array(reportElementSchema).optional(),
  createdAt: z.string(),
});

export type Consultation = z.infer<typeof consultationSchema>;
export type InsertConsultation = Omit<Consultation, 'id' | 'createdAt'>;
