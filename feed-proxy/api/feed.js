// Serves the podcast feed with future-dated episodes removed at request time.
//
// Why this exists: episodes are built and listed a day ahead so they are never
// late, but Spotify ignores a future pubDate and publishes whatever it finds,
// which put tomorrow's reading above today's. A static file cannot fix that,
// because it only changes when something regenerates it, and the GitHub cron
// that does so has been running up to ten hours behind.
//
// Filtering here instead means the answer is computed when Spotify asks. It can
// poll at any hour and the newest episode is always the current day's.

const SOURCE = "https://andrewbrain13-spec.github.io/Daily-readings/feed.xml";

export default async function handler(req, res) {
  try {
    const upstream = await fetch(SOURCE, {
      headers: { "cache-control": "no-cache" },
    });
    if (!upstream.ok) {
      res.status(502).send(`upstream feed returned ${upstream.status}`);
      return;
    }

    const xml = await upstream.text();
    const now = Date.now();
    let dropped = 0;

    const filtered = xml.replace(/[ \t]*<item>[\s\S]*?<\/item>\n?/g, (block) => {
      const found = block.match(/<pubDate>([^<]+)<\/pubDate>/);
      if (!found) return block;
      const when = Date.parse(found[1]);
      if (Number.isNaN(when)) return block;
      if (when > now) {
        dropped += 1;
        return "";
      }
      return block;
    });

    res.setHeader("Content-Type", "application/rss+xml; charset=utf-8");
    // Five minutes is short enough that a new day appears promptly and long
    // enough that repeated polls do not hammer the upstream file.
    res.setHeader("Cache-Control", "public, s-maxage=300, max-age=300");
    res.setHeader("X-Episodes-Held-Back", String(dropped));
    res.status(200).send(filtered);
  } catch (err) {
    res.status(502).send(`could not build feed: ${err.message}`);
  }
}
