import { LegalPage, LegalSection } from "@/components/legal-page";
import { getOperator } from "@/lib/operator";

export default function PrivacyPage() {
  const operator = getOperator();

  return (
    <LegalPage title="Privacy notice">
      <LegalSection heading="Who holds your data">
        <p>
          {operator.name} runs Bettersmith and is responsible for your data.
          Contact: {operator.email}.
        </p>
      </LegalSection>

      <LegalSection heading="What we store">
        <ul className="list-disc space-y-1 pl-5">
          <li>Your email address and a scrambled (hashed) password.</li>
          <li>
            What you enter: display name, experience level, how you describe
            yourself, goals, calorie target, habits and exercise.
          </li>
          <li>
            Results of food scans (dish, calories, macros), workout plans and XP.
          </li>
          <li>When you accepted this notice, and which version.</li>
          <li>A count of your AI requests, deleted after about a day.</li>
        </ul>
        <p>
          Some of this can reveal things about your health, which the law gives
          extra protection. We only use it with your explicit consent.
        </p>
      </LegalSection>

      <LegalSection heading="Photos and coach chats">
        <p>
          We don&apos;t save your photos or coach chats. They are sent to
          Google&apos;s Gemini AI to produce the feedback. Your browser removes
          location data from photos before they are sent. Google may keep what it
          receives for a limited time under its own terms.
        </p>
      </LegalSection>

      <LegalSection heading="Who else sees it">
        <p>
          Other signed-in users can see your display name and XP on the
          leaderboard, and nothing else. We use Supabase (database and login),
          Vercel (hosting) and Google (AI feedback) to run the app. They may
          process data outside the UK. We don&apos;t sell data or show adverts.
        </p>
      </LegalSection>

      <LegalSection heading="Why we may use it">
        <p>
          We rely on your consent, given when you sign up. You can withdraw it at
          any time by deleting your account in Settings.
        </p>
      </LegalSection>

      <LegalSection heading="How long we keep it">
        <p>
          Until you delete your account, which removes your data from our
          database straight away. Copies in backups are overwritten in time.
        </p>
      </LegalSection>

      <LegalSection heading="Your rights">
        <p>
          You can ask for a copy of your data, or for it to be corrected,
          deleted, restricted or moved elsewhere. Email {operator.email}. You can
          also complain to the Information Commissioner&apos;s Office at
          ico.org.uk.
        </p>
      </LegalSection>

      <LegalSection heading="Cookies">
        <p>
          We use cookies only to keep you logged in. Your theme and last-seen
          level are saved in your browser. There is no tracking or analytics.
        </p>
      </LegalSection>

      <LegalSection heading="Age">
        <p>Bettersmith is for people aged 18 and over.</p>
      </LegalSection>
    </LegalPage>
  );
}
