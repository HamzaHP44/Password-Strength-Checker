'use server';

/**
 * @fileOverview A password strength evaluation AI agent.
 *
 * - evaluatePasswordStrength - A function that handles the password strength evaluation process.
 * - EvaluatePasswordStrengthInput - The input type for the evaluatePasswordStrength function.
 * - EvaluatePasswordStrengthOutput - The return type for the evaluatePasswordStrength function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EvaluatePasswordStrengthInputSchema = z.object({
  password: z.string().describe('The password to evaluate.'),
});
export type EvaluatePasswordStrengthInput = z.infer<typeof EvaluatePasswordStrengthInputSchema>;

const EvaluatePasswordStrengthOutputSchema = z.object({
  strength: z
    .string()
    .describe(
      'The overall strength of the password (weak, medium, or strong), considering length, character types and common patterns.'
    ),
  lengthScore: z
    .number()
    .describe('A score (0-100) representing the password length, with 100 being a very long password.'),
  characterDiversityScore: z
    .number()
    .describe('A score (0-100) representing the diversity of characters used (lowercase, uppercase, numbers, symbols).'),
  patternScore: z
    .number()
    .describe(
      'A score (0-100) representing how much the password deviates from typical patterns like dictionary words, names, or common letter sequences.'
    ),
  justification: z
    .string()
    .describe('A detailed explanation of why the password received the given strength score.'),
});
export type EvaluatePasswordStrengthOutput = z.infer<typeof EvaluatePasswordStrengthOutputSchema>;

export async function evaluatePasswordStrength(
  input: EvaluatePasswordStrengthInput
): Promise<EvaluatePasswordStrengthOutput> {
  return evaluatePasswordStrengthFlow(input);
}

const prompt = ai.definePrompt({
  name: 'evaluatePasswordStrengthPrompt',
  input: {schema: EvaluatePasswordStrengthInputSchema},
  output: {schema: EvaluatePasswordStrengthOutputSchema},
  prompt: `You are an AI agent specialized in evaluating password strength.

  Assess the strength of the provided password based on the following criteria:

  - Length: Longer passwords are generally stronger.
  - Character Diversity: Passwords including a mix of uppercase letters, lowercase letters, numbers, and symbols are stronger.
  - Common Patterns: Passwords that avoid dictionary words, common names, letter or number sequences (e.g., "12345", "abcdef"), keyboard patterns (e.g., "qwerty"), and easily guessable variations are stronger.

  Provide a "strength" rating (weak, medium, or strong), assign scores (0-100) to "lengthScore", "characterDiversityScore", and "patternScore". Include a "justification" that explains how you came to this rating.

  Password: {{{password}}}

  Ensure that your scores are properly formatted and represent password strength accurately.
  `,
});

const evaluatePasswordStrengthFlow = ai.defineFlow(
  {
    name: 'evaluatePasswordStrengthFlow',
    inputSchema: EvaluatePasswordStrengthInputSchema,
    outputSchema: EvaluatePasswordStrengthOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
