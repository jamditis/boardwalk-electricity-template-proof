// Compare the local copies with the public Boardwalk source. Run the validators locally from the
// checked-in files so publishing never has to execute code fetched from another repository.
import { readFile } from "node:fs/promises";

const upstream = "https://raw.githubusercontent.com/CenterCoopMedia/njpbs/main/packages/content-core/src";

for (const name of ["datasets.ts", "plugins.ts"]) {
  const response = await fetch(new URL(name, upstream + "/"), { signal: AbortSignal.timeout(15_000) });
  if (!response.ok) throw new Error("Could not read Boardwalk's " + name + " (HTTP " + response.status + ").");
  const current = Buffer.from(await response.arrayBuffer());
  const vendored = await readFile(new URL("../vendor/boardwalk/" + name, import.meta.url));
  if (!vendored.equals(current)) {
    console.error(name + " differs from CenterCoopMedia/njpbs main. Refresh vendor/boardwalk and run npm test.");
    process.exitCode = 1;
  }
}

if (!process.exitCode) console.log("The vendored validators match Boardwalk main.");
