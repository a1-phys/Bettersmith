import "server-only";

/** Who runs this deployment. The legal pages fail rather than show a blank name. */
export function getOperator(): { name: string; email: string } {
  const name = process.env.OPERATOR_NAME;
  const email = process.env.CONTACT_EMAIL;
  if (!name || !email) {
    throw new Error("Set OPERATOR_NAME and CONTACT_EMAIL (see .env.local.example)");
  }
  return { name, email };
}
