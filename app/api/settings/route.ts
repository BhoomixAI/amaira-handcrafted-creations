import { withErrorHandling } from "@/server/http/route";
import { getStoreSettings } from "@/server/services/settings";

export async function GET() {
  return withErrorHandling(() => getStoreSettings());
}
