import { z } from "zod";

export const logIncidentSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters long."),
  description: z.string().min(20, "Description must be at least 20 characters long."),
  service: z.string().min(1, "Please select a service."),
  severity: z.enum(["low", "medium", "high", "critical"]),
  logs: z.string().optional(),
});

export type LogIncidentInput = z.infer<typeof logIncidentSchema>;

export type LogIncidentState = {
  message?: string;
  errors?: {
    title?: string[];
    description?: string[];
    service?: string[];
    severity?: string[];
    logs?: string[];
  };
};
