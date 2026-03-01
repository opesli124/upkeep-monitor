# Upkeep Monitor

Simple website monitoring for developers and small teams.

## Features

- **Easy Setup**: Add a website URL and start monitoring in seconds
- **Uptime Tracking**: Track your website availability over time
- **Response Time**: Monitor how fast your sites respond
- **Status Dashboard**: See all your monitors at a glance
- **Local Storage**: Your data stays in your browser

## Pricing

| Plan | Price | Features |
|------|-------|----------|
| Free | $0 | 1 monitor, 5-min checks |
| Pro | $9/mo | 10 monitors, 1-min checks |
| Business | $29/mo | Unlimited monitors, SMS alerts |

## Getting Started

### Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view your dashboard.

### Deployment

This project is configured for GitHub Pages deployment via GitHub Actions.

1. Fork this repository
2. Go to Settings → Pages
3. Set Source to "GitHub Actions"
4. Push your first commit to trigger the workflow

## How It Works

1. Add a website URL to monitor
2. The app checks your website periodically
3. View uptime stats and response times
4. Get alerts when sites go down

## Tech Stack

- Next.js 16
- React 19
- Tailwind CSS v4
- TypeScript
- LocalStorage for data persistence

## License

MIT
