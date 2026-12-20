import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Fonts are vendored in public/fonts (both SIL Open Font License) so renders
// never depend on network access.
export const ROUNDED = "Fredoka";
export const MARKER = "Permanent Marker";

loadFont({
  family: ROUNDED,
  url: staticFile("fonts/Fredoka-latin.woff2"),
  weight: "500 700",
});
loadFont({
  family: MARKER,
  url: staticFile("fonts/PermanentMarker-latin.woff2"),
  weight: "400",
});
