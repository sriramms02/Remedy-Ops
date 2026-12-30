"use server";

import { revalidatePath } from "next/cache";
import { incidentManager } from "./data-manager";
import { suggestSimilarIncidents } from "@/ai/flows/suggest-similar-incidents";
import { logIncidentSchema, type LogIncidentState } from "./schema";
import type { IncidentSeverity } from "./types";


export async function logIncidentAction(
  prevState: LogIncidentState | undefined,
  formData: FormData
): Promise<LogIncidentState> {
  const validatedFields = logIncidentSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    service: formData.get("service"),
    severity: formData.get("severity"),
    logs: formData.get("logs"),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Validation failed. Please check the fields.",
    };
  }

  // Add to our "live" data
  incidentManager.addIncident({
    ...validatedFields.data,
    severity: validatedFields.data.severity as IncidentSeverity
  });
  
  // Revalidate the incidents page to show the new incident
  revalidatePath("/incidents");
  revalidatePath("/");


  return { message: "Incident logged successfully!" };
}

export async function getSimilarIncidentsAction(input: {
  incidentDescription: string;
}) {
  if (process.env.NODE_ENV !== "development" || !input.incidentDescription) {
    return { similarIncidents: ["Similar incident lookup is only enabled in development right now."] };
  }
  
  try {
    const result = await suggestSimilarIncidents(input);
    return result;
  } catch (error) {
    console.error("Error calling suggestSimilarIncidents flow:", error);
    // Gracefully handle AI errors
    return { similarIncidents: ["Could not fetch AI suggestions at this time."] };
  }
}
