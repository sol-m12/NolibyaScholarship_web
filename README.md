# Noሊቢያ Scholarship

> *Turning dreams into degrees, not dangerous journeys.*

A fast, modern, mobile-responsive scholarship and opportunity listing web application built with **React (Vite)**, **React Router DOM**, **Tailwind CSS**, **Lucide React**, and **Supabase**, ready to deploy on **Netlify**.

## Features

- **Public Opportunities Board (`/`)**:
  - Live search across title, country/university, and description
  - Filter chips for Category (`All`, `Scholarship`, `Internship`, `Fellowship`, `Competition`)
  - Dropdown filters for Education Level (`level`) and Funding Type (`funding_type`)
  - Expired listings are automatically hidden from the public homepage
  - Clean responsive card grid with banner fallback, badges, and deadline urgency indicators
  - Shimmer loading skeletons, empty states, and error retry states
- **Opportunity Details Page (`/opportunity/:id`)**:
  - Full-width banner image, badges, country/university, education level, and deadline
  - Formatted description preserving line breaks
  - Prominent **Apply Now** button opening `apply_url` in a new tab
  - **Share on Telegram** and **Copy Link** actions
  - Direct links to expired listings still render cleanly with an *Applications Closed* banner
- **Protected Admin Portal (`/admin-login` & `/admin`)**:
  - Supabase Email/Password authentication (no public login button in the header — accessed via `/admin-login` or the subtle footer `Admin` link)
  - Summary counters (Total, Open on Site, Closing Soon, Expired)
  - Create & Edit form with direct banner image upload to Supabase Storage (`opportunity-images`) and image preview
  - Listings management table with search, status tabs (`All`, `Open`, `Expired`), Edit, and confirmed Delete modal

## Setup

1. **Copy the brand logo** (if not already in `public/logo.jpg`):
   Ensure your official Noሊቢያ Scholarship logo image is saved at `public/logo.jpg`.

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your Supabase credentials (and optional GA4 Measurement ID):
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX
   ```

4. **Run locally:**
   ```bash
   npm run dev
   ```

5. **Build for production:**
   ```bash
   npm run build
   ```

## Analytics (Google Analytics 4)

The app includes SPA-aware **Google Analytics 4** tracking via [analytics.js](src/lib/analytics.js) and [AnalyticsTracker.jsx](src/components/AnalyticsTracker.jsx):

- Activates automatically once `VITE_GA_MEASUREMENT_ID` (format `G-...`) is set in `.env` / Netlify environment variables
- Tracks every React Router page view without double-counting the initial load
- Automatically excludes admin routes (`/admin`, `/admin-login`, `/manage-nolibya-*`) from student reach metrics
- Captures key impact events: `view_opportunity`, `apply_click`, `share_telegram`, `copy_opportunity_link`, and `join_telegram_click`

## Supabase Schema Mapping

This app queries the `opportunities` table using these exact columns:

- `id`
- `title`
- `image_url`
- `category`
- `level`
- `funding_type`
- `country`
- `deadline`
- `description`
- `apply_url`
- `created_at`
- `updated_at`

Uploaded banner images are saved to the **`opportunity-images`** Storage bucket under `banners/` and the public URL is written to `image_url`.

## Netlify Deployment

- Build command: `npm run build`
- Publish directory: `dist`
- SPA routing: `public/_redirects` is included with `/*    /index.html   200`
- Environment variables: Add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and optionally `VITE_GA_MEASUREMENT_ID` in **Site Settings → Environment Variables** before deploying.
