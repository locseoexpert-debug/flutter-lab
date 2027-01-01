# Flutter Lab website and dashboard

- `site` is the public website, made with Astro. It holds two separate sites: **worldwide** at `/` in USD and **Pakistan** at `/pk/` in PKR.
- `dashboard` is your CRM, made with Next.js.
- Both use one Cloudflare database and one private storage for payment receipts.

## Put it on Cloudflare

**1. Push the code once.** In the `flutter-lab` folder:

```
git init -b main
git add -A
git commit -m "Flutter Lab website and dashboard"
git remote add origin https://locseoexpert-debug@github.com/locseoexpert-debug/flutter-lab.git
git push -u origin main
```

**2. Connect it in Cloudflare.** Workers & Pages, Create application, GitHub, choose `flutter-lab`. Do this two times:

| | Website | Dashboard |
|---|---|---|
| Project name | `flutter-lab-site` | `flutter-lab-dashboard` |
| Build command | `npm run build` | `npx opennextjs-cloudflare build` |
| Deploy command | `npx wrangler deploy` | `npx wrangler deploy` |
| Root directory (Path) | `site` | `dashboard` |

**3. Choose a setup code.** Open `flutter-lab-dashboard`, Settings, Variables and Secrets, Add. Type: Secret. Name: `SETUP_CODE`. Value: a long word that only you know.

**4. Make your login.** Open the dashboard address and type the setup code. This also fills the empty database. Until you do this, the website shows an error page.

**5. Add your payment accounts** in Settings, and test one order yourself.

**6. Connect your domain** only when you like the new site. Workers & Pages, `flutter-lab-site`, Settings, Domains: `www.flutter-lab.com` and `flutter-lab.com`. For `flutter-lab-dashboard`: `admin.flutter-lab.com`. First download a full backup of WordPress, and do not touch the MX records in DNS, or your email stops. Invoice and student links use `www.flutter-lab.com`, so they work only after this step.

**7. Google Search Console:** send the sitemap `https://www.flutter-lab.com/sitemap.xml`.

After that, each `git push` goes live by itself.

## Which Cloudflare plan

The files fit the free plan. The free plan allows very little computing time for each request, and a dashboard login can go over it. The Workers Paid plan (about $5 a month) is the safe choice for a business.

## Daily work

1. Open **Home**. "To do" shows payments to check, invoices to send and new leads.
2. A Pakistani customer orders. He gets the deposit invoice at once, pays and uploads a screenshot. You check your account and press **The money is in my account**.
3. A worldwide customer asks for a quote. You get a draft invoice. Check the scope. For Payoneer, make a payment request there and paste its link in the invoice. Press **Open it for the customer** and send the link by WhatsApp or email.
4. When the customer has tested the app, open the order and press **Make the balance invoice**.

## Students and videos

1. **Upload to YouTube** and set each video to **Unlisted**. Leave "Allow embedding" on. A private video does not play in the portal.
2. **Dashboard, Courses:** make a course. Paste one line for each lesson: `title, YouTube link`. Set the course to "Open for students".
3. **A student joins** on the website and pays. You press "The money is in my account". The lessons open.
4. Press **Make login link** and send it on WhatsApp. The student chooses his own password at `www.flutter-lab.com/student/`.
5. **After the paid time** the videos close by themselves, also on a page that is open. He can still log in, but he sees only the renewal page.
6. **When he pays again**, you mark the invoice as paid. The new time is added and he continues from the same second in the same video.

You can also press **Switch off**, **Switch on** or **Add 1 month** on each student page at any time. Each student can use two devices at once. A third login ends the oldest one.

**Please know:** an unlisted YouTube link can be copied by a student who knows how. YouTube cannot fully stop that. If you need real protection later, the videos must move to a paid service such as Cloudflare Stream.

## Google and AI search

- Send the sitemap in Google Search Console and in Bing Webmaster Tools. New guides are also sent to Bing by themselves.
- **Cloudflare, Security, Settings, AI Crawl:** keep *Search* and *Agents* on **Allow**. Do not choose **Block** for *Training*, because that can also block Googlebot and Bingbot. Use *Disallow* if you do not want AI training.
- Fill your Google Business Profile and ask each happy customer for a review. Add real reviews in the dashboard.
- Write one guide each month. The editor shows what is missing before you publish.

## Optional

- **Email alerts:** make a Resend account, verify your domain there, and add the secret `RESEND_API_KEY` to both Workers (Settings, Variables and Secrets). Fill "Email alerts" in the dashboard.
- **Spam protection:** make a Cloudflare Turnstile widget and add `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET` to `flutter-lab-site`. Limits and a hidden trap field already work without it.

## Where to change things

| What | Where |
|---|---|
| Prices, payment accounts, contact, guides, reviews | Dashboard |
| Worldwide page text | `site/src/pages` |
| Pakistan page text | `site/src/pages/pk` |
| Worldwide trade pages | `site/src/data/global-trades.ts` |
| Pakistan trade, city and course pages | `site/src/data/pk-*.json` |
| Form questions | `site/src/lib/forms.ts` |
| Colours and design | `site/src/styles/main.css` |
| Old address to new address | `site/src/lib/market.ts` |

3D pictures: Microsoft Fluent Emoji, MIT licence. Fonts: Jost and Plus Jakarta Sans, open licence, see `site/public/fonts`.
