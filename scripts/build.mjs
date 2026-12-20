import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

function runNodeBin(binPath, args) {
    const result = spawnSync(process.execPath, [binPath, ...args], {
        stdio: "inherit",
        env: process.env,
    });
    if (result.error) {
        console.error(result.error.message);
        process.exit(1);
    }
    if (result.status !== 0) {
        process.exit(result.status ?? 1);
    }
}

// Run pending Prisma migrations automatically before building Vercel production
// deployments so schema columns always exist before new routes serve traffic.
if (process.env.VERCEL_ENV === "production") {
    console.log("Vercel production build detected; running prisma migrate deploy...");
    const prismaBin = require.resolve("prisma/build/index.js");
    runNodeBin(prismaBin, ["migrate", "deploy"]);
}

const nextBin = require.resolve("next/dist/bin/next");
runNodeBin(nextBin, ["build", ...process.argv.slice(2)]);
