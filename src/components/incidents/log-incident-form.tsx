"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { logIncidentSchema, type LogIncidentState, type LogIncidentInput } from "@/lib/schema";
import { logIncidentAction, getSimilarIncidentsAction } from "@/lib/actions";
import type { Service } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  RadioGroup,
  RadioGroupItem,
} from "@/components/ui/radio-group";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Sparkles, Loader2, Lightbulb, AlertTriangle } from "lucide-react";

export default function LogIncidentForm({ availableServices }: { availableServices: Service[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [formState, setFormState] = useState<LogIncidentState | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [description, setDescription] = useState("");
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<LogIncidentInput>({
    resolver: zodResolver(logIncidentSchema),
    defaultValues: {
      title: "",
      description: "",
      logs: "",
      service: "",
      severity: "medium",
    },
  });

  const descValue = watch("description");
  useEffect(() => {
    setDescription(descValue);
  }, [descValue]);

  useEffect(() => {
    const handler = setTimeout(async () => {
      if (description && description.length > 30) {
        setIsAiLoading(true);
        try {
          const result = await getSimilarIncidentsAction({ incidentDescription: description });
          setAiSuggestions(result.similarIncidents || []);
        } catch (error) {
          console.error("AI suggestion failed:", error);
          setAiSuggestions([]);
        }
        setIsAiLoading(false);
      } else {
        setAiSuggestions([]);
      }
    }, 1500);

    return () => clearTimeout(handler);
  }, [description]);
  
  const onSubmit = async (data: LogIncidentInput) => {
    setIsSubmitting(true);
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
        if(value) {
            formData.append(key, value);
        }
    });

    const result = await logIncidentAction(undefined, formData);
    setFormState(result);
    setIsSubmitting(false);

    if (result.message?.includes("success")) {
      toast({
        title: "Success",
        description: result.message,
      });
      router.push('/incidents');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                 <Controller
                    name="title"
                    control={control}
                    render={({ field }) => <Input id="title" placeholder="e.g., 502 Bad Gateway on Checkout" {...field} />}
                  />
                {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                 <Controller
                    name="description"
                    control={control}
                    render={({ field }) => (
                      <Textarea
                        id="description"
                        placeholder="Describe the issue, its impact, and any steps to reproduce."
                        rows={6}
                        {...field}
                      />
                    )}
                  />
                {errors.description && <p className="text-sm text-destructive">{errors.description.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="logs">Logs or Error Traces (Optional)</Label>
                 <Controller
                    name="logs"
                    control={control}
                    render={({ field }) => (
                        <Textarea
                          id="logs"
                          placeholder="Paste any relevant logs or stack traces here."
                          rows={4}
                          className="font-mono text-xs"
                           {...field}
                        />
                    )}
                  />
                {errors.logs && <p className="text-sm text-destructive">{errors.logs.message}</p>}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="service">Affected Service</Label>
                <Controller
                  name="service"
                  control={control}
                  render={({ field }) => (
                     <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a service" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableServices.map((service) => (
                          <SelectItem key={service.id} value={service.name}>
                            {service.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.service && <p className="text-sm text-destructive">{errors.service.message}</p>}
              </div>

              <div className="space-y-2">
                <Label>Severity</Label>
                <Controller
                  name="severity"
                  control={control}
                  render={({ field }) => (
                    <RadioGroup onValueChange={field.onChange} value={field.value} className="flex space-x-4">
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="low" id="low" />
                        <Label htmlFor="low">Low</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="medium" id="medium" />
                        <Label htmlFor="medium">Medium</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="high" id="high" />
                        <Label htmlFor="high">High</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="critical" id="critical" />
                        <Label htmlFor="critical">Critical</Label>
                      </div>
                    </RadioGroup>
                  )}
                />
                {errors.severity && <p className="text-sm text-destructive">{errors.severity.message}</p>}
              </div>
            </CardContent>
          </Card>

          {(isAiLoading || aiSuggestions.length > 0) && (
            <Alert>
              <Sparkles className="h-4 w-4" />
              <AlertTitle className="flex items-center gap-2">
                AI Suggestions
                {isAiLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              </AlertTitle>
              <AlertDescription>
                {aiSuggestions.length > 0 ? (
                  <ul className="mt-2 list-disc list-inside space-y-1">
                    {aiSuggestions.map((suggestion, index) => (
                      <li key={index} className="text-xs">{suggestion}</li>
                    ))}
                  </ul>
                ) : (
                  isAiLoading ? "Analyzing description for similar incidents..." : "No suggestions found."
                )}
              </AlertDescription>
            </Alert>
          )}

        </div>
      </div>

      <div className="mt-8 flex justify-end">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Log Incident
        </Button>
      </div>

      {formState?.message && !formState.message.includes("success") && (
        <Alert className="mt-4" variant='destructive'>
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{formState.message}</AlertDescription>
        </Alert>
      )}
    </form>
  );
}
