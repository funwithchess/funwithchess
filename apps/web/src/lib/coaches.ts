import type { Topic } from "@chess/coach";
import type { CoachName } from "@chess/ui/components/drawing";

export interface CoachInfo {
  drawing: CoachName;
  /** The real player who inspired the character. */
  inspiredBy: string;
  name: string;
  topics: Array<Topic>;
}

const LASKER: CoachInfo = {
  drawing: "lasker",
  inspiredBy: "Emanuel Lasker",
  name: "Lasker",
  topics: ["threats", "forks"],
};
const MORPHY: CoachInfo = {
  drawing: "morphy",
  inspiredBy: "Paul Morphy",
  name: "Morphy",
  topics: ["mates", "chances"],
};
const CAPABLANCA: CoachInfo = {
  drawing: "capablanca",
  inspiredBy: "José Raúl Capablanca",
  name: "Capablanca",
  topics: ["trades"],
};
const MENCHIK: CoachInfo = {
  drawing: "menchik",
  inspiredBy: "Vera Menchik",
  name: "Menchik",
  topics: ["safety"],
};

export const COACHES = [LASKER, MORPHY, CAPABLANCA, MENCHIK];

const BY_TOPIC: Record<Topic, CoachInfo> = {
  chances: MORPHY,
  forks: LASKER,
  mates: MORPHY,
  safety: MENCHIK,
  threats: LASKER,
  trades: CAPABLANCA,
};

export const coachFor = (topic: Topic): CoachInfo => BY_TOPIC[topic];
