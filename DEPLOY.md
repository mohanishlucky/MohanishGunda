# Portfolio Customization & Deployment Guide

## 1. Editing Your Content
All personal data, links, startup banner text, projects, tech stack, and education live in one file:
- `src/data/portfolio.ts`

You can customize:
- `startupBanner.adBoardText` and `startupBanner.playerName`
- `projects` and `techStack`
- `about`, `education`, and `certifications`

---

## 2. Direct Email Routing (`ContactModal`)
Out of the box, the **Let's Talk** and **HIRE ME** modal routes messages to `mohanishgunda@gmail.com` via:
- **Gmail Web Compose** (opens pre-filled in Gmail in a new tab)
- **Native `mailto:` Mail App** trigger
- **1-click Copy** for email address and formatted message

To enable silent background form submission without opening a mail client, add either environment variable in Vercel/Netlify (or `.env`):
- `VITE_WEB3FORMS_ACCESS_KEY` — Free access key from [web3forms.com](https://web3forms.com) registered to `mohanishgunda@gmail.com`
- `VITE_FORMSPREE_ENDPOINT` — Form endpoint from [formspree.io](https://formspree.io)

---

## 3. Deploy to Vercel
1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Keep the detected **Vite** preset settings:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Click **Deploy**. `vercel.json` handles SPA routing for `/notes`.

---

## 4. Deploy to Netlify
1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Go to [app.netlify.com](https://app.netlify.com) and choose **Add new site → Import an existing project**.
3. Configure the build settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. Click **Deploy site**. `public/_redirects` handles SPA routing for `/notes`.
