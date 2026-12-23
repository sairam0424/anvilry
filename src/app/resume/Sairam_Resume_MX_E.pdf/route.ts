import { resumeVariants } from "@/lib/profile";

/**
 * The résumé PDF moved. This address was shared outside the site, so it answers a
 * permanent redirect to the current file instead of a 404.
 */
export function GET() {
  return new Response(null, {
    status: 308,
    headers: { Location: resumeVariants[0].file },
  });
}
