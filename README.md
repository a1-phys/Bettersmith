# Bettersmith

> [!WARNING]
> **Beta, in active development. Not finished and not ready for public use.**
> Current version: `0.3.0-beta.1`. Expect bugs, missing features, breaking changes and possible data loss.

A self-improvement web app, called Vantage AI until version `0.3.0-beta.1`: habit streaks, exercise and calorie logging, an XP leaderboard, and AI feedback on workouts, meals, outfits and posture.

**It isn't medical advice.** AI feedback can be wrong, and no doctor, dietitian, physiotherapist or other professional checks it. The app is for people aged 18 and over.

## Status

| Version | Date | State | What it is |
| --- | --- | --- | --- |
| `0.3.0-beta.1` | 25 Dec 2026 | **Current beta** | New name, password reset, security fixes, consent and privacy, beta labelling |
| `0.2.0` | 6 Aug 2026 | Superseded, insecure | Posture check, activity heatmap, more exercises |
| `0.1.1` | 6 Aug 2026 | Superseded, insecure | Dashboard polish |
| `0.1.0` | 6 Aug 2026 | Superseded, insecure | First working build |

Every version below `1.0.0` is a development version. Don't run anything older than `0.3.0-beta.1`. Details are in [CHANGELOG.md](CHANGELOG.md).

Still missing: data export, wider automated tests (only the date and streak rules are covered so far), content reporting inside the app, and a professional legal review of the terms and privacy notice.

## Run it locally

Needs Node.js 22.18 or later and a [Supabase](https://supabase.com) project.

1. Run `npm install`.
2. Copy `.env.local.example` to `.env.local` and fill in every value.
3. In the Supabase SQL editor, run each file in `supabase/migrations` in number order.
4. In Supabase, go to Authentication, then Email templates, then Reset password, and set the link to `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}`.
5. Run `npm run dev` and open http://localhost:3000.

Before opening a pull request, run `npm run lint`, `npm run typecheck` and `npm test`.

Upgrading from `0.2.0`: run migration `0006` and deploy the new code together. Each breaks without the other.

## Before letting anyone else use it

1. **Turn on billing for the Gemini API project.** [Google's terms](https://ai.google.dev/gemini-api/terms) don't allow the free tier for apps with users in the UK, EEA or Switzerland, and let Google staff read what is sent to it.
2. In Supabase Authentication settings: minimum password length 10, email confirmation on, secure password change on, and only your own site in the redirect URLs.
3. Pay the [ICO data protection fee](https://www.gov.uk/data-protection-register-notify-ico-personal-data) if the [self-assessment](https://ico.org.uk/fee-self-assessment) says you need to, and write a data protection impact assessment.
4. Have someone qualified check `/terms` and `/privacy`. They are drafts.

Until that is done, keep "Allow new users to sign up" switched off in Supabase.

## Security

Please report problems privately. See [SECURITY.md](SECURITY.md).

## Licence

No licence is granted. All rights reserved.

Bettersmith is an independent project. It isn't affiliated with or endorsed by any other product or company, including those with similar names.
