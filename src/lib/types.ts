export type IncidentStatus = 'unresolved' | 'resolved' | 'investigating';
export type IncidentSeverity = 'low' | 'medium' | 'high' | 'critical';

export type Incident = {
  id: string;
  title: string;
  description: string;
  status: IncidentStatus;
  severity: IncidentSeverity;
  service: string;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
  resolvedAt?: string; // ISO string
  logs?: string;
  rootCause?: string;
  remedy?: string;
  updatedBy: string; // User name
};

export type Service = {
  name: string;
  id: string;
};
