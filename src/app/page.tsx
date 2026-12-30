import Dashboard from '@/components/dashboard/dashboard';
import { incidents, services } from "@/lib/data";

export default function DashboardPage() {
  return <Dashboard initialIncidents={incidents} availableServices={services} />;
}
