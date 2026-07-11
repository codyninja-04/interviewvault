import { anthropic, CLAUDE_MODEL } from './client';
import { extractJson } from './json';
import type { QuestionType } from '@/lib/types';

// Generates the answer a strong candidate should work toward for a single logged
// question, plus the one insight that unlocks it and, if the user wrote down what
// they actually said, an honest read on what they missed.

export interface IdealAnswerResult {
  ideal_answer: string;
  key_insight: string;
  what_i_missed: string | null;
  time_to_solve: string;
}

export async function generateIdealAnswer(
  question: {
    question_text: string;
    question_type: QuestionType | null;
    topic_tags: string[];
    difficulty: string | null;
    company_name: string;
    my_answer: string | null;
    time_taken_minutes: number | null;
  },
  userContext: { primary_language: string; years_experience: number | null }
): Promise<IdealAnswerResult> {
  const myAnswerContext = question.my_answer
    ? `What I actually answered:\n${question.my_answer}\n\nTell me what I got right and what I missed.`
    : 'I did not answer this well enough to write it down.';

  const response = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 1500,
    system: `You are a senior software engineer helping a developer build a personal interview knowledge base. You generate the ideal answer they should have given and extract the key insight that makes this question tricky.

For algorithm and data structure questions:
- Give the optimal approach with time and space complexity
- Code the solution in ${userContext.primary_language}
- Explain the trick or insight that unlocks the problem
- Note the common mistakes people make

For system design questions:
- Give a structured answer: requirements, high level design, deep dive, trade-offs
- Reference real world systems they should know about
- Call out what interviewers are actually testing with this question

For behavioural questions:
- Give a STAR format ideal answer template they can adapt
- Explain what the interviewer is really assessing
- List common mistakes such as vague answers or not quantifying impact

Singapore tech interview context: companies like Grab, Shopee, GovTech, DBS and ByteDance SG have specific patterns, mention them if relevant.

Return valid JSON only, no prose around it:
{
  "ideal_answer": string (the full ideal answer they should work toward, can be long for complex questions, use Markdown),
  "key_insight": string (the one thing that unlocks this question, max 2 sentences),
  "what_i_missed": string | null (based on their answer, what key elements were absent, null if no answer was provided),
  "time_to_solve": string (how long a strong candidate should take, for example "15 to 20 minutes for the optimal solution")
}`,
    messages: [
      {
        role: 'user',
        content: `Question: "${question.question_text}"
Type: ${question.question_type ?? 'unspecified'} | Tags: ${question.topic_tags.join(', ') || 'none'} | Difficulty: ${question.difficulty ?? 'unspecified'}
Company: ${question.company_name}
Time I took: ${question.time_taken_minutes ? `${question.time_taken_minutes} minutes` : 'not tracked'}

${myAnswerContext}`,
      },
    ],
  });

  const raw = response.content[0]?.type === 'text' ? response.content[0].text : '{}';
  const parsed = extractJson<Partial<IdealAnswerResult>>(raw);

  return {
    ideal_answer: parsed.ideal_answer ?? 'Claude could not generate an answer for this one. Try again.',
    key_insight: parsed.key_insight ?? '',
    what_i_missed: parsed.what_i_missed ?? null,
    time_to_solve: parsed.time_to_solve ?? '',
  };
}
