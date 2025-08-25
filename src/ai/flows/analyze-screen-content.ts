'use server';

/**
 * @fileOverview A screen content analysis AI agent.
 *
 * - analyzeScreenContent - A function that handles the screen content analysis process.
 * - AnalyzeScreenContentInput - The input type for the analyzeScreenContent function.
 * - AnalyzeScreenContentOutput - The return type for the analyzeScreenContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeScreenContentInputSchema = z.object({
  screenDataUri: z
    .string()
    .describe(
      "A screenshot of the user's screen, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  query: z.string().describe('The user query related to the screen content.'),
});
export type AnalyzeScreenContentInput = z.infer<typeof AnalyzeScreenContentInputSchema>;

const AnalyzeScreenContentOutputSchema = z.object({
  response: z.string().describe('The AI response based on the screen content and user query.'),
});
export type AnalyzeScreenContentOutput = z.infer<typeof AnalyzeScreenContentOutputSchema>;

export async function analyzeScreenContent(input: AnalyzeScreenContentInput): Promise<AnalyzeScreenContentOutput> {
  return analyzeScreenContentFlow(input);
}

const analyzeScreenContentPrompt = ai.definePrompt({
  name: 'analyzeScreenContentPrompt',
  input: {schema: AnalyzeScreenContentInputSchema},
  output: {schema: AnalyzeScreenContentOutputSchema},
  prompt: `You are an AI assistant that analyzes screen content and provides relevant responses.

  Analyze the following screen content and provide a response to the user's query.

  Screen Content: {{media url=screenDataUri}}
  User Query: {{{query}}}
  `,
});

const analyzeScreenContentFlow = ai.defineFlow(
  {
    name: 'analyzeScreenContentFlow',
    inputSchema: AnalyzeScreenContentInputSchema,
    outputSchema: AnalyzeScreenContentOutputSchema,
  },
  async input => {
    const {output} = await analyzeScreenContentPrompt(input);
    return output!;
  }
);
