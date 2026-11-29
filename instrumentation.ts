import { getEnv } from "@/server/env";

export async function register(): Promise<void> {
  getEnv();
}
