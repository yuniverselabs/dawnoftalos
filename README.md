# Dawn of Talos
Lightweight PHP content site for AI news, glossary entries, tutorials, and tools.

## Requirements
- PHP 8.0+ (uses functions like `str_starts_with`)
- No database required
- No Composer dependencies required

## Quick start
1. From project root, start the PHP dev server:
   ```bash
   SITE_URL=http://127.0.0.1:8000 php -S 127.0.0.1:8000 -t public
   ```
2. Open:
   - `http://127.0.0.1:8000/`

Notes:
- `SITE_URL` is optional, but recommended for correct canonical/meta URLs during local testing.
- App entrypoint is `public/index.php`.

## Project structure
- `public/`  
  Web root (`index.php`, static assets under `public/assets/`)
- `app/`  
  App/router logic and view templates
  - `app/App.php` route handling
  - `app/Views/` templates
  - `app/Services/ContentRepository.php` content loading and front matter parsing
- `content/`  
  Markdown content files
  - `content/pages/` static pages (`/about/`, `/contact/`, etc.)
  - `content/news/`, `content/glossary/`, `content/tutorial/`, `content/tools/`
- `config/site.php`  
  Site settings, enabled post types, SEO defaults
- `storage/`  
  Runtime logs (for example contact form fallback logs)

## How content works
Each `.md` file can contain front matter, then markdown body:

```md
---
title: Example Title
slug: example-title
type: news
status: published
published_at: 2026-04-18
excerpt: Short summary text.
categories: [AI News, Workflows]
tags: [agents, productivity]
seo_title: Example SEO Title
seo_description: Example SEO description.
image: /assets/images/royalty-free/news-general.jpg
image_alt: Example image alt text
---
# Heading
Body copy here.
```

Common fields:
- Required in practice: `title`, `slug`, `type`, `status`, `published_at`
- Optional but recommended: `excerpt`, `categories`, `tags`, `seo_title`, `seo_description`, `image`, `image_alt`

## Add or edit pages
### Edit an existing page
1. Open the page markdown in `content/pages/` (example: `content/pages/about.md`).
2. Update front matter and/or body content.
3. Refresh the browser.

### Add a new page
1. Create a new file in `content/pages/`, e.g. `content/pages/privacy.md`.
2. Set front matter:
   - `type: page`
   - `slug: privacy`
   - `status: published`
3. The page will be available at `/privacy/`.
4. If you want it in navigation/footer, add a link in `app/Views/layout.php`.

## Add or edit posts (News/Glossary/Tutorials/Tools)
1. Create or edit markdown files in:
   - `content/news/`
   - `content/glossary/`
   - `content/tutorial/`
   - `content/tools/`
2. Keep `type` aligned with folder (`news`, `glossary`, `tutorial`, `tools`).
3. Use `status: published` to show content on the site.

Routes:
- Archive: `/{type}/` (example `/news/`)
- Single: `/{type}/{slug}/` (example `/news/the-ai-shift-to-agentic-workflows/`)

## Styling and layout changes
- Global/site styles: `public/assets/css/styles.css`
- Homepage layout: `app/Views/home.php`
- Archive layout: `app/Views/archive.php`
- Single layout: `app/Views/single.php`
- Shared cards: `app/Views/partials/card.php`

## Enable/disable content sections
Enabled post types are configured in `config/site.php` under `post_types`.
If a type is removed there, its archive/singles will no longer resolve.

## Basic validation
Run PHP lint checks after edits:

```bash
php -l app/App.php
php -l app/Views/layout.php
php -l public/assets/css/styles.css
```

For broader checks, lint any file you changed:

```bash
php -l path/to/changed-file.php
```
