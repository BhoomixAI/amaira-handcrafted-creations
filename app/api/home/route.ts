import { withErrorHandling } from "@/server/http/route";
import { getHome } from "@/server/services/catalogue";

export async function GET() {
  return withErrorHandling(() => getHome());
}
