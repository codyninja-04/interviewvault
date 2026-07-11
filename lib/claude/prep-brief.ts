import { anthropic, CLAUDE_MODEL } from './client';
import type { InterviewQuestion } from '@/lib/types';

// Generates the killer feature: a personalised pre-interview brief built from the
// user's own documented weaknesses and the questions a given company asked them
// before. Not a generic study list, a specific 5 minute read for tonight.

export async function generatePrepBrief(params: {
  targetCompany: string;
  targetRole: string;
  roundType: string;
  interviewDate: string | null;
  weakTopics: string[];
  questionsToReview: InterviewQuestion[];
  patternsSummary: string;
  userLevel: string;
}): Promise<string> {
  const questionsContext = params.questionsToReview
    .slice(0, 10)
    .map(
      (q) =>
        `- [${q.difficulty || 'unrated'}] ${q.question_text} (rated ${
          q.self_performance_rating ?? '?'
        }/5, ${q.got_hint ? 'needed hint' : 'no hint'})`
    )
    .join('\n');

  const response = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 1400,
    system: `You generate personalised pre-interview preparation briefs for software engineers, based on their actual historical interview data: what they got wrong before, what patterns show up, what to focus on in the next 48 hours.

This is NOT a generic "study these topics" list. It is a specific, personalised brief based on their documented weaknesses.

Structure the brief in Markdown with these sections:
## Company Context
## Your Historical Weak Spots (Relevant to This Round)
## Questions to Re-Review Tonight
## Key Things to Remember in the Room
## One Thing That Will Make the Difference

Be direct and honest. If they have a recurring DP problem, say it directly and give them the specific pattern to practise. If they historically lose points in behavioural rounds by being vague, tell them that and how to fix it. Keep it to a genuine five minute read.`,
    messages: [
      {
        role: 'user',
        content: `Preparing for: ${params.roundType} at ${params.targetCompany} for ${params.targetRole}
${params.interviewDate ? `Interview date: ${params.interviewDate}` : ''}
My level: ${params.userLevel}

My weak topics: ${params.weakTopics.join(', ') || 'not enough data yet'}

Pattern analysis summary: ${params.patternsSummary}

Questions from my vault I should re-review:
${questionsContext || 'No prior questions logged for this company yet.'}

Generate my prep brief.`,
      },
    ],
  });

  return response.content[0]?.type === 'text' ? response.content[0].text : '';
}
