# Z TOPIC — Global Content Research & Production Studio

Installable PWA for researching content opportunities and preparing original short-form videos.

## Working features
- YouTube Viral Research: search public videos by keyword, region, recency and sort order; show available views, likes, comments, publication date and source link.
- TikTok Creative Center, Google Trends and YouTube Explore links for official trend discovery.
- Niche Research: compare six Z TOPIC niches with a transparent heuristic score for demand, competition, monetization fit and production effort.
- Hook Analyzer: inspect user-provided title/opening text and generate original hook alternatives. This is text-pattern analysis, not hidden retention analytics.
- Content Builder: create an original script and storyboard in Indonesian or English.
- Approval Queue: manual review before production.
- Video Studio: create a prompt for Meta AI Muse and render a simple local motion graphic.

## YouTube API setup
1. Open https://console.cloud.google.com/
2. Create a project and enable YouTube Data API v3.
3. Create an API key under Credentials.
4. Restrict the key to the Z TOPIC GitHub Pages website as an HTTP referrer and restrict API access to YouTube Data API v3.
5. Paste the key into Viral Research. The app keeps it in page memory only; it is not saved to localStorage or committed to GitHub.

YouTube API quota and policies are controlled by Google and may change. Check Google Cloud Console for current quota.

## Important limits
- YouTube view counts are cumulative totals, not proof of recent growth or virality velocity.
- TikTok Creative Center is an official external source; this app does not scrape TikTok or claim a direct TikTok API connection.
- Niche scores are heuristic estimates, not market research statistics.
- Hook analysis uses text supplied by the user; it cannot see private retention or watch-time data.
- Content Builder uses structured templates; no external generative AI model is connected yet.
- Meta AI Muse is used manually by copying the generated prompt. There is no Muse API integration.
- Local render is a simple motion graphic, not generated AI footage.
- No automatic social posting or analytics integration is connected.
- Research references and drafts are stored in this browser on this device. Clearing site data can remove them.

## Deploy
GitHub Pages serves this static PWA. Open the site in Safari/Chrome and add it to the Home Screen.
