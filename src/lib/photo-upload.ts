// Vercel rejects request bodies over 4.5 MB. Photos are resized before upload,
// so real ones are far smaller than this.
const MAX_BODY_CHARS = 4_000_000;

// "/9j/" is how a JPEG's first three bytes look in base64.
const BASE64_JPEG = /^\/9j\/[A-Za-z0-9+/]+={0,2}$/;

/** Returns the uploaded JPEG as base64, or null if the body isn't a valid photo. */
export async function readPhoto(request: Request): Promise<string | null> {
  const body = await request.text();
  if (body.length > MAX_BODY_CHARS) return null;

  let photo: unknown;
  try {
    photo = JSON.parse(body)?.photo;
  } catch {
    return null;
  }
  return typeof photo === "string" && BASE64_JPEG.test(photo) ? photo : null;
}
