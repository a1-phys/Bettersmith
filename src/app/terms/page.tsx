import { LegalPage, LegalSection } from "@/components/legal-page";
import { getOperator } from "@/lib/operator";

export default function TermsPage() {
  const operator = getOperator();

  return (
    <LegalPage title="Beta terms">
      <LegalSection heading="This is an unfinished beta">
        <p>
          Bettersmith is run by {operator.name} ({operator.email}). It is still
          being built and tested. Features may change, break or disappear, and
          your data could be lost. Don&apos;t rely on it for anything important.
        </p>
      </LegalSection>

      <LegalSection heading="It isn't medical or professional advice">
        <p>
          Feedback on food, posture, workouts, outfits and habits is written by
          AI. It can be wrong. No doctor, dietitian, physiotherapist or other
          professional has checked it. Speak to a GP before changing your diet or
          exercise if you are pregnant, have a medical condition or injury, or
          have or have had an eating disorder. Stop exercising if you feel pain,
          dizzy or short of breath.
        </p>
        <p>
          Never use a food scan to check for allergens or to work out a dose of
          medication.
        </p>
      </LegalSection>

      <LegalSection heading="Using it">
        <ul className="list-disc space-y-1 pl-5">
          <li>You must be 18 or over.</li>
          <li>
            Only upload photos of yourself, your own meals or your own clothes. No
            nudity, and nobody under 18 in the picture.
          </li>
          <li>
            Don&apos;t use a display name that is offensive, illegal or pretends
            to be someone else.
          </li>
          <li>
            Don&apos;t attack the service, get around its limits or access anyone
            else&apos;s data.
          </li>
        </ul>
        <p>
          To report a display name or anything else, email {operator.email}. We
          can remove content or close accounts that break these terms.
        </p>
      </LegalSection>

      <LegalSection heading="Responsibility">
        <p>
          The beta is free and provided as it is. Nothing in these terms limits
          liability for death or personal injury caused by negligence, for fraud,
          or for anything else the law doesn&apos;t allow to be limited, and your
          legal rights as a consumer are unaffected.
        </p>
      </LegalSection>

      <LegalSection heading="Law">
        <p>
          The law of England and Wales applies. If you live elsewhere in the UK,
          you keep the protection of your local law and courts.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
