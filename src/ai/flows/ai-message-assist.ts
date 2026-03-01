'use server';
/**
 * @fileOverview An AI assistant that provides suggestions for quick replies or contextual feedback.
 *
 * - aiMessageAssist - A function that handles the AI message assistance process.
 * - AIMessageAssistInput - The input type for the aiMessageAssist function.
 * - AIMessageAssistOutput - The return type for the aiMessageAssist function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIMessageAssistInputSchema = z.object({
  currentMessage: z
    .string()
    .describe('The message the user is currently typing.'),
  conversationHistory: z
    .array(
      z.object({
        role: z.enum(['user', 'model']),
        content: z.string(),
      })
    )
    .optional()
    .describe(
      'An array of previous messages in the conversation, ordered from oldest to newest.'
    ),
});
export type AIMessageAssistInput = z.infer<typeof AIMessageAssistInputSchema>;

const AIMessageAssistOutputSchema = z.object({
  suggestions: z
    .array(z.string())
    .describe('An array of AI-powered suggestions for quick replies or contextual feedback.'),
});
export type AIMessageAssistOutput = z.infer<typeof AIMessageAssistOutputSchema>;

export async function aiMessageAssist(input: AIMessageAssistInput): Promise<AIMessageAssistOutput> {
  return aiMessageAssistFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiMessageAssistPrompt',
  input: {schema: AIMessageAssistInputSchema},
  output: {schema: AIMessageAssistOutputSchema},
  prompt: `You are an AI assistant designed to provide helpful quick replies or contextual feedback in a chat application.
Your goal is to help the user communicate more efficiently and respond appropriately.

Consider the following conversation history, if available:
{{#if conversationHistory}}
  {{#each conversationHistory}}
    {{this.role}}: {{{this.content}}}
  {{/each}}
{{/if}}

The user is currently typing: "{{{currentMessage}}}"

Based on the current message and conversation history, provide a few concise and relevant suggestions for quick replies or contextual feedback.
The suggestions should be natural, helpful, and fit the ongoing conversation.
Focus on short, actionable phrases.

Suggestions:`,
});

const aiMessageAssistFlow = ai.defineFlow(
  {
    name: 'aiMessageAssistFlow',
    inputSchema: AIMessageAssistInputSchema,
    outputSchema: AIMessageAssistOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
