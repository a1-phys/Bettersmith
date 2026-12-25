/** Reads a text field, trimmed and capped. Missing or non-text fields give "". */
export function textField(
  formData: FormData,
  name: string,
  maxLength: number,
): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}
