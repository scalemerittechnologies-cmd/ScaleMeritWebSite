# ScaleMerit Technologies

Is folder mein poori Next.js website hai. Public pages bina keys ke bhi khulenge. Website Cloudflare Workers par chalti hai aur leads Cloudflare D1 database mein save hoti hain. Agar save confirm nahi hota hai to visitor ko Call aur WhatsApp ke options milte hain.

## 1. Apne computer par website chalayein

Node.js 24 LTS ya uske baad ka supported version aur npm use karein. Terminal mein ScaleMerit folder se shuru karein.

```sh
cd website
npm ci
cp .env.example .env.local
npm run dev
```

Agar pehle se `.env.local` hai to copy wala step skip karein. Browser mein [localhost:3000](http://localhost:3000) kholein. Server ko rokne ke liye Control + C dabayein. Dev aur build commands Next.js ke Webpack option ka use karte hain. Montserrat font local package se aata hai.

## 2. Database

Leads `scalemerit-db` naam ke D1 database (Asia-Pacific region) mein hain. Tables `migrations/` se bante hain. Local database ke liye:

```sh
npx wrangler d1 migrations apply scalemerit-db --local
```

Live database par nayi migration lagane ke liye `npm run db:migrate` chalayein.

## 3. Server settings

Live values Cloudflare secrets mein hain. Inhe Git, chat ya screenshot mein na daalein. Local testing ke liye `.env.local` bharein.

| Setting | Kya hai |
| --- | --- |
| `ADMIN_EMAIL` | Admin login ki email |
| `ADMIN_PASSWORD_HASH` | Admin password ka SHA-256 hash |
| `LIMIT_SECRET` | Spam limit ke liye random secret |

Naya admin password banane ke liye `npm run admin:password` chalayein. Password sirf ek baar terminal mein dikhega, use password manager mein save karein. Cloudflare par sirf hash jaata hai. Naya password banate hi purane sessions band ho jaate hain.

Har 15 minute mein ek number se 3 aur ek network address se 8 valid submissions tak allow hain.

## 4. Enquiry aur admin check karein

- Home page par School select karein. Uske neeche Get a Free Quote se School ERP selected aana chahiye. Apna test number use karke submit karein.
- [Admin login](http://localhost:3000/admin) mein admin email aur password se sign in karein. Sabse upar nayi lead, sahi service aur country code check karein. Status aur notes badal kar Save karein. Search aur status filter lagane ke liye Search dabayein. Export results as CSV se applied filter ke saare results milte hain.
- Admin session 12 ghante chalta hai, uske baad phir sign in karein. Shared device par Sign out karein. CSV mein customer data hota hai, isliye private rakhein.
- Automatic popup ko dobara test karne ke liye nayi private window kholein. Close ke baad 7 din aur success ke baad us browser mein automatic popup band rehta hai. Quote buttons hamesha kaam karte hain. Privacy page par popup sirf button se khulta hai.

## 5. Checks aur production build

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run test:integration
npm run start -- -H 127.0.0.1 -p 3190
```

Browser tests ke liye Google Chrome installed hona chahiye. Integration test se pehle `npm run cf:build` chalayein. Test 3192 par local Cloudflare server aur temporary D1 database use karta hai. Live project ki zaroorat nahi hai. Port 3192 pehle free rakhein. Local tests ke baad live site par ek test enquiry bhi zaroor karein.

3190 ka server chalta rehne dein. Dusre terminal mein isi folder se `npm run test:screens` chalayein. Screenshots `test-results/` mein milenge. Script 360, 768 aur 1440 px par home, popup aur service page check karti hai. Mobile bar alag viewport screenshot mein dikhega. Full-page screenshot mein use hide kiya hai taaki neeche ka content dekh sakein.

## 6. Cloudflare par deploy karein

```sh
npm run deploy
```

Project ka naam `scalemerit-website` hai aur settings `wrangler.jsonc` mein hain. Pehli baar `npx wrangler login` se sign in karein.

## 7. Domain

Main address `www.scalemerit.in` hai aur `scalemerit.in` us par redirect hota hai. Domain BigRock par registered hai. Cloudflare mein domain add karne par jo do nameservers milte hain, unhe BigRock mein set karna hota hai.

## Baad mein changes

- Services aur page copy ke liye `lib/services.ts`, sample screens ke liye `lib/industries.ts`, contact details ke liye `lib/site.ts` dekhein. Service ka naam badle to SQL requirement constraint aur icons bhi sync karein. Existing database ke liye nayi migration likhein.
- Original logo `public/logo-icon.png` mein hai. `npm run icons` se favicon, Apple icon aur share image dobara generate ho sakte hain.
- Launch se pehle privacy policy, follow-up process aur actual support terms ko apne business ke hisaab se review karein. Purani enquiries ko jab zaroorat na ho to authorised admin Cloudflare D1 dashboard se delete kar sakta hai.

