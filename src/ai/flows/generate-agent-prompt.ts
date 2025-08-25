'use server';

/**
 * @fileOverview An AI agent prompt generator.
 *
 * - generateAgentPrompt - A function that generates a prompt for an AI agent.
 * - GenerateAgentPromptInput - The input type for the generateAgentPrompt function.
 * - GenerateAgentPromptOutput - The return type for the generateAgentPrompt function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAgentPromptInputSchema = z.object({
  agentName: z.string().describe('The name of the AI agent.'),
  agentIntroduction: z.string().describe('The introduction of the AI agent.'),
  agentPromptPlaceholder: z.string().describe('The placeholder for the agent prompt.'),
});
export type GenerateAgentPromptInput = z.infer<typeof GenerateAgentPromptInputSchema>;

const GenerateAgentPromptOutputSchema = z.object({
  agentPrompt: z.string().describe('The generated prompt for the AI agent.'),
});
export type GenerateAgentPromptOutput = z.infer<typeof GenerateAgentPromptOutputSchema>;

export async function generateAgentPrompt(input: GenerateAgentPromptInput): Promise<GenerateAgentPromptOutput> {
  return generateAgentPromptFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateAgentPromptPrompt',
  input: {schema: GenerateAgentPromptInputSchema},
  output: {schema: GenerateAgentPromptOutputSchema},
  prompt: `You are an AI agent prompt generator. You will generate a prompt for an AI agent based on the following information:

Agent Name: {{{agentName}}}
Agent Introduction: {{{agentIntroduction}}}
Agent Prompt Placeholder: {{{agentPromptPlaceholder}}}

Here is the generated agent prompt:`, // Fixed the typo here
});

const generateAgentPromptFlow = ai.defineFlow(
  {
    name: 'generateAgentPromptFlow',
    inputSchema: GenerateAgentPromptInputSchema,
    outputSchema: GenerateAgentPromptOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
