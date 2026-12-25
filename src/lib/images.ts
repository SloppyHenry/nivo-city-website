// Size of a picture in public/, read at build time, so the page keeps its place while it loads.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { imageMetadata } from "astro/assets/utils";

const known = new Map<string, { width: number; height: number }>();

export async function imageSize(src: string): Promise<{ width?: number; height?: number }> {
  if (!src.startsWith("/")) return {};
  let size = known.get(src);
  if (!size) {
    const { width, height } = await imageMetadata(readFileSync(join(process.cwd(), "public", src)), src);
    size = { width, height };
    known.set(src, size);
  }
  return size;
}
