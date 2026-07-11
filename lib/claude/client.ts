import Anthropic from '@anthropic-ai/sdk';

// One shared Claude client for every AI feature in InterviewVault: ideal answer
// generation, pattern analysis across a user's history, and the pre-interview
// prep brief.
export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

// The current workhorse model. Sharp enough to reason across a whole interview
// history and write a genuinely personalised brief.
export const CLAUDE_MODEL = 'claude-sonnet-5';
