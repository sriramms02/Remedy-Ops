import LogIncidentForm from "@/components/incidents/log-incident-form";
import { services } from "@/lib/data";

export default function NewIncidentPage() {
  return (
    <div className="container mx-auto max-w-4xl py-8">
      <div className="space-y-2 mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Log New Incident</h1>
        <p className="text-muted-foreground">
          Fill out the form below to report a new incident. Provide as much detail as possible.
        </p>
      </div>
      
      <LogIncidentForm availableServices={services} />
    </div>
  );
}
