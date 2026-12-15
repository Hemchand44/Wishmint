// scripts/indexnow-submit.ts
// Submits all public sitemap URLs to IndexNow after deploy.
// Dry-run: npx tsx scripts/indexnow-submit.ts --dry-run
// Submit:  npx tsx scripts/indexnow-submit.ts

import { getAllArticles } from "../src/lib/blog/articles";

const HOST = "wishmint.in";
const BASE_URL = `https://${HOST}`;
const INDEXNOW_KEY = "99852f8cbf0945f285cc92913f935013";
const KEY_LOCATION = `${BASE_URL}/${INDEXNOW_KEY}.txt`;

function getPublicSitemapUrls(): string[] {
    const core = [
        `${BASE_URL}/`,
        `${BASE_URL}/blog`,
        `${BASE_URL}/contact`,
        `${BASE_URL}/privacy`,
        `${BASE_URL}/terms`,
        `${BASE_URL}/refund`,
    ];
    const articles = getAllArticles().map((a) => `${BASE_URL}/blog/${a.slug}`);
    return [...core, ...articles];
}

async function main() {
    const dryRun = process.argv.includes("--dry-run");
    const urlList = getPublicSitemapUrls();
    const payload = {
        host: HOST,
        key: INDEXNOW_KEY,
        keyLocation: KEY_LOCATION,
        urlList,
    };

    if (dryRun) {
        console.log("IndexNow dry-run payload:");
        console.log(JSON.stringify(payload, null, 2));
        return;
    }

    // Verify keyLocation is live before submitting URLs
    const keyRes = await fetch(KEY_LOCATION, { cache: "no-store" });
    const keyBody = (await keyRes.text()).trim();
    if (!keyRes.ok || keyBody !== INDEXNOW_KEY) {
        console.error(
            `Aborting: ${KEY_LOCATION} returned HTTP ${keyRes.status}. Deploy public/${INDEXNOW_KEY}.txt first.`
        );
        process.exitCode = 1;
        return;
    }

    const res = await fetch("https://api.indexnow.org/indexnow", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify(payload),
    });

    console.log(`IndexNow response: HTTP ${res.status} ${res.statusText} (${urlList.length} URLs)`);
    if (!res.ok) {
        const errText = await res.text().catch(() => "");
        console.error(errText);
        process.exitCode = 1;
    }
}

void main();
