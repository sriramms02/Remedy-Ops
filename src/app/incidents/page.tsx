import IncidentsView from "@/components/incidents/incidents-view";
import { services, incidents } from "@/lib/data";

export default function IncidentsPage() {
  const availableServices = services;
  const initialIncidents = incidents;

  return (
    <IncidentsView initialIncidents={initialIncidents} availableServices={availableServices} />
  );
}
