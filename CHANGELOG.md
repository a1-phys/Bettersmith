# Changelog

Versions follow [Semantic Versioning](https://semver.org). Anything below `1.0.0` is in development and may change without notice. Versions before `0.3.0-beta.1` were numbered afterwards, from the commit history.

## Unreleased

### Added

- Automated tests for the date and streak rules. Run them with `npm test`.

### Fixed

- Days now start at midnight UK time instead of midnight UTC. During British Summer Time, habits, reps and meals logged between midnight and 1am counted towards the day before, which could break a streak or block logging a habit for the new day.

## 0.3.0-beta.1 (25 December 2026)

First version labelled as a beta. **Run migration `0006_security_hardening.sql` when you deploy this.**

### Added

- Forgotten-password and reset-password pages.
- Beta banner with the version number on every page, and search engines told not to index the site.
- Privacy notice and beta terms (drafts).
- Sign-up requires confirming you are 18 or over, accepting the terms, and consenting to health data use. The version and time are recorded.
- Daily AI limits: 30 requests per user and 500 across the app.

### Security

- Updated Next.js from 16.3.0 to 16.5.3 and patched other packages, clearing every known vulnerability reported by `npm audit`, including critical remote code execution ones.
- Profile details (self-description, goals, calorie target) were readable by every signed-in user. Now only by their owner.
- XP could be set to any number by the user. Now only the server can change it.
- Login and reset links could redirect to another site. Now they can't.
- Links could make the site display an attacker's text. Pages now show fixed messages only.
- Uploads and chat messages are checked for type and size.
- Location and device details are removed from photos before upload.
- Added a Content Security Policy and other browser protections. Switched off the unused image optimizer.
- Minimum password length raised from 6 to 10. Changing a password signs out other devices.
- Default display names no longer come from the user's email address.
- Personal Claude Code settings are no longer in the repository.

### Changed

- Renamed from Vantage AI to Bettersmith, because other health apps already use the name Vantage.
- The AI no longer plays a "registered dietitian" or "physical therapist", which are legally protected titles in the UK. Safety rules now apply to every AI request.
- Daily calorie goals must be between 1,400 and 6,000 kcal.
- Goal feedback appears on the page instead of in the web address.
- Workout plans are made when you press Generate, not when the page loads.

### Fixed

- The Workout page crashed for anyone who skipped onboarding.

## 0.2.0 (6 August 2026)

- Posture check, activity heatmap, and logging for sit-ups and squats as well as push-ups.

## 0.1.1 (6 August 2026)

- Clearer visual hierarchy on the dashboard.

## 0.1.0 (6 August 2026)

- First working build: accounts, habits and streaks, XP and leaderboard, AI coach, workout plans, outfit critique, food scanner, calorie tracking and settings.
