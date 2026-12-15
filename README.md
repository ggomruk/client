# Stratyix client

> Part of **Stratyix**. How all services fit together, how to run them locally, and how to deploy to Lightsail (MongoDB Atlas) is in [`RUNNING.md` in ggomruk_api_server](https://github.com/ggomruk/ggomruk_api_server/blob/feat/stock-integration/RUNNING.md).

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

### Production setup (stratyix.com + api.stratyix.com)

Set these Vercel project environment variables:

- `NEXT_PUBLIC_API_URL=https://api.stratyix.com/api/v1`
- `NEXT_PUBLIC_WS_URL=https://api.stratyix.com`

The API must allow the client origin via `CORS_ORIGIN` and `CLIENT_URL`; see `ggomruk_api_server/deploy/README.md`.
