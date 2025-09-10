# Storyden frontend template: Next.js

This is an example project showing how you can build a fully custom Storyden frontend. This example uses Next.js with server-side rendering and the Storyden generated OpenAPI client to implement a basic Hacker News clone.

## Development

Run a Storyden API container on port 8000:

```bash
docker run ghcr.io/southclaws/storyden:1.25.5-backend
```

This example was set up with v1.25.5 but any future version will probably work just fine.

Run the Next.js app:

```bash
npm run dev
```

Navigate to http://localhost:3000 and play around!
