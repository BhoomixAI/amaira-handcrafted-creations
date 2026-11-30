export const REFRESH_EVENT = "ahc:refresh";

export function emitRefresh(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(REFRESH_EVENT));
  }
}
