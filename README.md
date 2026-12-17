# Z TOPIC — Content Studio

Lightweight installable PWA starter for a multi-topic digital media workflow.

## MVP features
- Dashboard with six categories, including Funny & Comedy.
- Sample trend radar, clearly labeled as sample data rather than live monitoring.
- Template-based idea and script generator in Indonesian and English.
- Local draft storage and manual approval queue.
- Responsive layout and basic offline app-shell caching.

## Current limitations
- No live trend API, external AI model, video rendering, or social publishing integration is connected yet.
- Drafts are stored in the browser on this device. Clearing browser site data can remove them.
- Verify all claims, dates, sources, and media/music licenses before production.
- Approval marks a draft as approved for production; it does not publish anything.

## Run
Open index.html in a browser or deploy this folder to a static host such as GitHub Pages.

## Next steps
1. Connect a real trend source with timestamps and source links.
2. Add an AI provider through a secure backend; never expose API keys in frontend code.
3. Build an original video and subtitle workflow.
4. Add platform publishing only through supported official integrations.
