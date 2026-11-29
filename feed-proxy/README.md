# Dynamic feed

The podcast feed Spotify actually reads. It lives on Vercel at:

    https://daily-readings-feed-andrewbrain13-specs-projects.vercel.app/feed.xml

## Why it exists

Episodes are built and listed a day ahead so they are never late. Spotify
ignores a future `pubDate` and publishes whatever it finds, which put
tomorrow's reading above today's in the show.

A static file cannot solve both at once. It only changes when something
regenerates it, and the GitHub schedule that does so has run up to ten hours
late. Waiting for the morning run meant the reading arrived mid-morning;
listing a day early meant the wrong episode sat on top.

This endpoint computes the answer when Spotify asks. It fetches the full feed
from GitHub Pages and drops any episode whose `pubDate` is still in the future.
Spotify can poll at any hour and always sees the current day's reading as the
newest one.

Because `pubDate` is 07:00 UTC, each day becomes visible at 1am US Central in
winter and 2am in summer, well before the 7am task.

## Redeploying

Nothing here changes often. If it needs to, deploy this folder to the Vercel
project `daily-readings-feed`. Keep Vercel Authentication switched off on that
project, or Spotify gets a login redirect instead of the feed.
