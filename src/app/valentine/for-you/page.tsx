import { permanentRedirect } from "next/navigation";

// The old free-surprise recipient route is retired. The Valentine film is
// made only in Studio; this page explains it. Old links land on the article
// instead of a 404.
export default function OldValentineSurprisePage() {
  permanentRedirect("/valentine");
}
