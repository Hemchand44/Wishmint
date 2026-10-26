async function test() {
    const res = await fetch('http://localhost:3005/');
    console.log('Status:', res.status);
    console.log('Headers:');

    for (const [k, v] of res.headers.entries()) {
        if (k.toLowerCase().includes('link')) {
            console.log(`  ${k}: ${v}`);
        }
    }

    const text = await res.text();
    const preloads = text.match(/<link[^>]+(?:preload|font)[^>]*>/gi) || [];

    console.log('\nHTML preload tags:');
    for (const p of preloads) {
        console.log(' ', p);
    }

    const woffMatches = [
        ...new Set(text.match(/\/_next\/static\/[^\s"'<>)]+\.woff2/g) || [])
    ];

    console.log('\nWOFF2 references in HTML:');
    for (const w of woffMatches) {
        console.log(' ', w);
    }
}

test().catch(console.error);