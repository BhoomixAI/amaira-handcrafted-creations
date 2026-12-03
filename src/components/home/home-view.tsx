import { LandingView } from "./landing-view";
import { StoreView } from "./store-view";

type HomeViewProps = {
  /** "landing" = clean full-screen 3D showcase; "store" = full storefront home */
  variant?: "landing" | "store";
};

export function HomeView({ variant = "store" }: HomeViewProps) {
  return variant === "landing" ? <LandingView /> : <StoreView />;
}
