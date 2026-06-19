import { body as minimalismCritique } from "./minimalism-critique";
import { body as maximalismCritique } from "./maximalism-critique";
import { body as circulationBasics } from "./circulation-basics";
import { body as lowCeilingBasics } from "./low-ceiling-basics";
import { body as whatIsIot } from "./what-is-iot";
import { body as matterProtocol } from "./matter-protocol";
import { body as smartHomeVsHubs } from "./smart-home-vs-hubs";
import { body as lightingMoodGuide } from "./lighting-mood-guide";
import { body as livingRoomSetup } from "./living-room-setup";
import { body as philipsHueVsYeelight } from "./philips-hue-vs-yeelight";
import { body as matterPairing } from "./matter-pairing";

export const postBodies: Record<string, string> = {
  "minimalism-critique": minimalismCritique,
  "maximalism-critique": maximalismCritique,
  "circulation-basics": circulationBasics,
  "low-ceiling-basics": lowCeilingBasics,
  "lighting-mood-guide": lightingMoodGuide,
  "living-room-setup": livingRoomSetup,
  "what-is-iot": whatIsIot,
  "matter-protocol": matterProtocol,
  "smart-home-vs-hubs": smartHomeVsHubs,
  "philips-hue-vs-yeelight": philipsHueVsYeelight,
  "matter-pairing": matterPairing,
};

export function getPostBody(slug: string): string | undefined {
  return postBodies[slug];
}
