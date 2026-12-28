export type Screen = "tracker" | "notifications";

export function readRoute(hash: string): {
  screen: Screen;
  applicationId?: string;
} {
  if (hash === "#notifications") return { screen: "notifications" };
  if (hash.startsWith("#application/")) {
    try {
      return {
        screen: "tracker",
        applicationId: decodeURIComponent(hash.slice(13)),
      };
    } catch {
      return { screen: "tracker", applicationId: "" };
    }
  }
  return { screen: "tracker" };
}
