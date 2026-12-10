import { solve } from "./pow";

self.onmessage = async (e: MessageEvent<{ aufgabe: string; bits: number }>) => {
  self.postMessage(await solve(e.data.aufgabe, e.data.bits));
};
