# InterviewVault

A personal knowledge base for software engineers who go through interviews and
want to actually retain what they learn. Every time you finish an interview,
crushed it or bombed it, you log what was asked, what you answered, what the ideal
answer was, and what you would do differently. Over time it builds a private
library of your real interview experiences, organised by topic and company, with
Claude surfacing the patterns across your history and writing you a personalised
brief before the next one.

This is not a LeetCode tracker. Every question in the vault is something that was
actually asked of you at a real company. That dataset is one hundred percent
yours and completely personalised to your interview profile.

## Stack

- **Next.js 14** (App Router) with **TypeScript** in strict mode
- **Supabase** (Postgres, Auth, Row Level Security)
- **Claude** (`claude-sonnet-5`) for ideal answers, pattern analysis and prep briefs
- **Recharts** for the ability radar and rating trend
- **Tailwind CSS**, dark serious palette, a developer's personal wiki feel

## Getting started

```bash
npm install
cp .env.local.example .env.local   # fill in the values
npm run dev
```

### Environment

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key for trusted server work |
| `ANTHROPIC_API_KEY` | Claude API key |
| `NEXT_PUBLIC_APP_URL` | Public app URL |

### Database

Run `supabase/migrations/001_initial_schema.sql` against your Supabase project. It
creates the profile, entries, questions, pattern and brief tables, the full text
search vector on questions, the indexes, and the RLS policies that scope every row
to its owner.

## How it fits together

- **Log** — a two step form. Context first, then the reflection and the questions,
  where the value lives. Each question can pull an AI ideal answer without leaving
  the form.
- **Vault** — full text search over your own history, filter by type, sort by
  lowest rated or needs review. Each question opens to its ideal answer, the amber
  key insight, and similar questions across your history.
- **Companies** — every session and question grouped by who asked it.
- **Patterns** — a locally computed ability radar and rating trend always show;
  Claude's written analysis, the part that names exactly what to fix, is a Pro
  feature.
- **Prep brief** — the killer feature. The night before an interview, it pulls
  every question that company asked you and every weakness in the topics they like
  to test, and generates a specific five minute read.

## Plans

Free holds three interviews and fifteen questions with the full vault, search and
the local radar. Pro (`$10/month`) unlocks unlimited logging, AI ideal answers,
pattern analysis and prep briefs. Billing is not wired up in this build; set
`is_pro` on your profile row to try the Pro features.

## Scripts

```bash
npm run dev        # local dev
npm run build      # production build
npm run typecheck  # tsc --noEmit
npm run lint       # next lint
```
