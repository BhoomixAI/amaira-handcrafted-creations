import { withErrorHandling } from "@/server/http/route";
import { getCategories } from "@/server/services/catalogue";

export async function GET() {
  return withErrorHandling(() => getCategories());
}
