# RemedyOps

Incident management and root cause analysis platform for operations teams to log outages, document resolutions, and surface historical remedies during active triage.

## Capabilities

- **Operational Dashboard:** Tracks total, resolved, and active incidents, mean time to resolution (MTTR), severity distribution, and top affected services with time-range filtering and optional live refresh.
- **Incident Management:** Split-pane incident queue and detail view supporting search, status and severity classification, raw log inspection, root cause analysis, and remedy documentation.
- **Structured Incident Intake:** Schema-validated reporting workflow capturing title, description, affected service, severity level, and optional error logs or stack traces.
- **Similar Incident Lookup:** Genkit and Gemini integration that surfaces relevant past incidents as operators enter an incident description.

## Getting Started

```bash
npm install
npm run dev
```

Available at `http://localhost:9002`. Configure `GEMINI_API_KEY` in `.env` to enable similar incident lookup.
