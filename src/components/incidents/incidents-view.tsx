"use client";

import { useState, useMemo, useEffect } from "react";
import type { Incident, IncidentSeverity, IncidentStatus, Service } from "@/lib/types";
import { incidentManager } from "@/lib/data-manager";
import { Input } from "@/components/ui/input";
import { Search, GripVertical } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format, parseISO } from "date-fns";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";

const severityColors: Record<IncidentSeverity, string> = {
  critical: "bg-red-500",
  high: "bg-orange-500",
  medium: "bg-yellow-500",
  low: "bg-blue-500",
};

const statusColors: Record<IncidentStatus, string> = {
  resolved: "bg-green-500",
  investigating: "bg-yellow-500",
  unresolved: "bg-red-500",
};


const statusText: Record<IncidentStatus, string> = {
  resolved: "Resolved",
  investigating: "Investigating",
  unresolved: "Unresolved",
};


export default function IncidentsView({ initialIncidents, availableServices }: { initialIncidents: Incident[], availableServices: Service[] }) {
  const [incidents, setIncidents] = useState<Incident[]>(initialIncidents);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(initialIncidents.length > 0 ? initialIncidents[0].id : null);
  
  useEffect(() => {
    const handleUpdate = (newIncidents: Incident[]) => {
      setIncidents([...newIncidents]);
    };

    incidentManager.subscribe(handleUpdate);
    // incidentManager.start(); // Live updates disabled by default

    return () => {
      incidentManager.unsubscribe(handleUpdate);
      // incidentManager.stop();
    };
  }, []);

  const filteredIncidents = useMemo(() => {
    const sorted = [...incidents].sort((a,b) => parseISO(b.createdAt).getTime() - parseISO(a.createdAt).getTime());
    if (!searchQuery) return sorted;
    return sorted.filter(
      (incident) =>
        incident.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        incident.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        incident.service.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery, incidents]);

  const selectedIncident = useMemo(() => {
    return incidents.find(inc => inc.id === selectedIncidentId) || null;
  }, [selectedIncidentId, incidents]);
  
  // Auto-select first incident if current selection is removed
  useEffect(() => {
    if (filteredIncidents.length > 0 && !filteredIncidents.find(i => i.id === selectedIncidentId)) {
      setSelectedIncidentId(filteredIncidents[0].id);
    } else if (filteredIncidents.length === 0) {
      setSelectedIncidentId(null);
    }
  }, [filteredIncidents, selectedIncidentId]);


  return (
    <div className="flex-1 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4 min-h-0">
      <Card className="md:col-span-1 lg:col-span-1 flex flex-col min-h-0">
        <CardHeader className="p-4">
          <CardTitle className="text-lg">All Incidents</CardTitle>
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search incidents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0 flex-1 overflow-y-auto">
          <div className="flex flex-col">
            {filteredIncidents.map((incident) => (
              <button
                key={incident.id}
                onClick={() => setSelectedIncidentId(incident.id)}
                className={`flex items-start text-left p-4 border-b last:border-b-0 hover:bg-muted/50 transition-colors duration-150 ${selectedIncidentId === incident.id ? 'bg-muted' : ''}`}
              >
                <div className="flex-shrink-0">
                    <span className={`inline-block h-2.5 w-2.5 rounded-full mr-3 mt-1.5 ${severityColors[incident.severity]}`}></span>
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-sm">{incident.title}</p>
                  <p className="text-xs text-muted-foreground">{incident.service} &middot; {format(parseISO(incident.createdAt), 'MMM d, yyyy')}</p>
                </div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="md:col-span-2 lg:col-span-3 min-h-0 overflow-y-auto">
        {selectedIncident ? (
          <Card className="h-full">
            <CardHeader>
              <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className="capitalize">
                            <span className={`inline-block h-2 w-2 rounded-full mr-2 ${severityColors[selectedIncident.severity]}`}></span>
                            {selectedIncident.severity}
                        </Badge>
                         <Badge variant="outline" className={`capitalize`}>
                             <span className={`inline-block h-2 w-2 rounded-full mr-2 ${statusColors[selectedIncident.status]}`}></span>
                             {statusText[selectedIncident.status]}
                        </Badge>
                    </div>
                    <CardTitle className="text-2xl">{selectedIncident.title}</CardTitle>
                    <p className="text-sm text-muted-foreground">
                        {selectedIncident.service} &middot; Reported on {format(parseISO(selectedIncident.createdAt), "MMMM d, yyyy 'at' h:mm a")}
                    </p>
                  </div>
                  <Button variant="ghost" size="icon">
                      <GripVertical className="h-5 w-5" />
                  </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label className="font-semibold">Description</Label>
                <p className="text-muted-foreground mt-1">{selectedIncident.description}</p>
              </div>

              {selectedIncident.logs && (
                 <div>
                    <Label className="font-semibold">Logs / Traces</Label>
                    <pre className="mt-1 p-3 bg-muted rounded-md text-xs font-mono overflow-x-auto"><code>{selectedIncident.logs}</code></pre>
                 </div>
              )}
             
              <div className="space-y-2">
                <Label htmlFor="root-cause" className="font-semibold">Root Cause Analysis</Label>
                <Textarea id="root-cause" placeholder="Identify and document the root cause..." defaultValue={selectedIncident.rootCause} rows={4} />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="remedy" className="font-semibold">Remedy / Workaround</Label>
                <Textarea id="remedy" placeholder="Describe the implemented solution or workaround..." defaultValue={selectedIncident.remedy} rows={4} />
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline">Cancel</Button>
                <Button>Save Changes</Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="flex items-center justify-center h-full rounded-lg border-2 border-dashed border-muted">
            <div className="text-center">
              <p className="text-lg font-semibold">No Incident Selected</p>
              <p className="text-muted-foreground">Select an incident from the list to view its details.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
