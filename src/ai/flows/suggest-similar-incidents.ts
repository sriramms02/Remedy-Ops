'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestSimilarIncidentsInputSchema = z.object({
  incidentDescription: z
    .string()
    .describe('The description of the current incident.'),
});
export type SuggestSimilarIncidentsInput = z.infer<
  typeof SuggestSimilarIncidentsInputSchema
>;

const SuggestSimilarIncidentsOutputSchema = z.object({
  similarIncidents: z
    .array(z.string())
    .describe('A list of similar past incidents.'),
});
export type SuggestSimilarIncidentsOutput = z.infer<
  typeof SuggestSimilarIncidentsOutputSchema
>;

export async function suggestSimilarIncidents(
  input: SuggestSimilarIncidentsInput
): Promise<SuggestSimilarIncidentsOutput> {
  return suggestSimilarIncidentsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestSimilarIncidentsPrompt',
  input: {schema: SuggestSimilarIncidentsInputSchema},
  output: {schema: SuggestSimilarIncidentsOutputSchema},
  prompt: `You are an expert incident analyst. Given the description of the current incident, suggest similar past incidents.
\nCurrent incident description: {{{incidentDescription}}}
\nSimilar past incidents:`,
});

const suggestSimilarIncidentsFlow = ai.defineFlow(
  {
    name: 'suggestSimilarIncidentsFlow',
    inputSchema: SuggestSimilarIncidentsInputSchema,
    outputSchema: SuggestSimilarIncidentsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
