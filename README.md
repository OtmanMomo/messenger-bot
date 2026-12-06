# Messenger Bot dyal Otmane - YouTube Downloader

Bot rسمي dyal Facebook Messenger (Graph API), hosted 3la Netlify bale ma5dam (free).

## Chno kaydir
1. Kteb chi search f Messenger (matalan: "solo leveling trailer")
2. L-bot kayjib lik natayej men YouTube (carousel)
3. Khtar "Video" wla "Audio"
4. Kaytelechargeha b yt-dlp, kay-compressiha b ffmpeg ila kberet 3la 25MB, w kaysebt lik l'video f Messenger

## Structure
- `netlify/functions/webhook.js` - kayst9bel events men Meta (verify + forward)
- `netlify/functions/download-background.js` - l-worker: search, download, compress, send

## Secrets (Netlify -> Site configuration -> Environment variables)
- `VERIFY_TOKEN` - token dyal webhook verification
- `PAGE_ACCESS_TOKEN` - token dyal Page (men Meta)
- `INTERNAL_SECRET` - bin webhook w background
- `APP_SECRET` (optionnel) - signature verification
