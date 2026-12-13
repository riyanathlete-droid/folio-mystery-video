# Folio Mystery: production repo

## Use it
1. Add the workflow file. The connector that uploaded this repo could not write `.github/workflows/`, so add `.github/workflows/render.yml` yourself (GitHub: Add file > Create new file, paste the contents from `folio-mystery.zip`).
2. Optional: add secret PEXELS_API_KEY for free stock clips behind the graphics.
3. Actions > "Render Folio Mystery episode" > Run workflow.
4. Download artifacts `long_episode` (out/long_episode.mp4, 1920x1080, 60 fps) and `linked_short` (out/linked_short.mp4, 1080x1920, 60 fps).

Local preview: `npm install`, `pip install -r requirements.txt`, `node scripts/build-episode.mjs`, `npm run studio`.
Regenerate the scene plan after a build: `npm run plan` (writes docs/scene-plan.md).

## What was checked
- Facts: see docs/fact-check.md.
- Word counts: long narration 1,350 words; Short narration 127 words.
- Timing dry run (`--fake-tts`): long 549 s, Short 52 s; both inside their limits.
- TypeScript syntax: 0 errors in src/ (a type check was not possible here).

## Not verified
Network was blocked in my build environment, so these were NOT run: npm install, a Remotion compile or render, a real edge-tts run, and the GitHub workflow. Expect small errors on the first run.

## Known risks
- Caption alignment stops the build if more than 10% of spoken words fail to match the script. Check the log.
- Artifact storage on the free GitHub plan is 500 MB. Eight 1080p chunks plus the final files may come close, so keep retention at 1 day.
- Remotion is free for individuals and companies of up to 3 people; larger teams need a company license.
- The Short is a condensed edit of Chapters 2 and 4, not a verbatim block.
- The cold-open store is an illustrative composite, not reported footage.
