# ScaleMerit Technologies

Is folder mein poori Next.js website hai. Public pages bina keys ke bhi khulenge. Lead save karne aur admin ke liye Supabase setup zaroori hai. Agar save confirm nahi hota hai to visitor ko Call aur WhatsApp ke options milte hain.

## 1. Apne computer par website chalayein

Node.js 24 LTS ya uske baad ka supported version aur npm use karein. Terminal mein ScaleMerit folder se shuru karein.

```sh
cd website
npm ci
cp .env.example .env.local
npm run dev
```

Agar pehle se `.env.local` hai to copy wala step skip karein. Browser mein [localhost:3000](http://localhost:3000) kholein. Server ko rokne ke liye Control + C dabayein. Dev aur build commands Next.js ke Webpack option ka use karte hain. Montserrat font local package se aata hai.

## 2. Supabase project aur database banayein

1. [Supabase dashboard](https://supabase.com/dashboard) par sign in karein. New project mein apni organisation, project name aur India ke paas ka available region select karein. Database password ko password manager mein rakhein.
2. Project ready hone par SQL Editor mein New query kholein. [001_leads.sql](supabase/migrations/001_leads.sql) ka **poora** SQL paste karke ek baar Run karein. Yeh migration naye project ke liye hai. Agar pehle se leads table hai to pehle backup aur schema check karein.
3. Table Editor mein `leads` aur `enquiry_limits` dekhein. Dono par RLS on rehna chahiye. Public Data API mein `public` schema available rakhein. Anonymous ya authenticated role ko direct access ki policy mat dein. Server hi data read ya change karta hai.
4. Authentication settings mein [Allow new users to sign up](https://supabase.com/docs/guides/auth/general-configuration) aur anonymous sign-ins band karein. Email/password login enabled rakhein.
5. Authentication → Users → Add user → Create new user mein apna private admin email aur strong unique password daalein. Apni email verify karein ya apne verified address ke liye Auto Confirm select karein. Website par sign-up page nahi hai.

## 3. Server settings bharein

Project ka URL Connect panel se aur dono keys Project Settings → [API Keys](https://supabase.com/docs/guides/api/api-keys) se milegi. Website ki `.env.local` file mein ye values daalein.

| Setting | Kya bharna hai |
| --- | --- |
| `SUPABASE_URL` | Project ka HTTPS URL, database connection string nahi |
| `SUPABASE_PUBLISHABLE_KEY` | Publishable key, admin login ke liye |
| `SUPABASE_SECRET_KEY` | Secret key, sirf server ke liye |
| `ADMIN_EMAIL` | Step 2 mein banaye hue confirmed user ki email |
| `TRUSTED_IP_HEADER` | Vercel aur local testing ke liye blank chhodein |

Secret key ko kabhi browser, chat, screenshot, Git ya `NEXT_PUBLIC_` variable mein na rakhein. Database password aur admin password bhi env file mein nahi chahiye. Keys change karne ke baad local server restart karein. Hosting par settings badalne ke baad redeploy karein.

Har 15 minute mein ek number se 3 aur ek network address se 8 valid submissions tak allow hain. Counters Postgres mein hain. Vercel par [x-vercel-forwarded-for](https://vercel.com/docs/headers/request-headers) use hota hai. Dusri hosting par sirf tab header set karein jab trusted proxy use overwrite karta ho aur origin directly accessible na ho. IP na milne par shared limit 100 hai. Number wali limit phir bhi lagti hai.

## 4. Enquiry aur admin check karein

- Home page par School select karein. Uske neeche Get a Free Quote se School ERP selected aana chahiye. Apna test number use karke submit karein.
- [Admin login](http://localhost:3000/admin) mein admin email aur password se sign in karein. Sabse upar nayi lead, sahi service aur country code check karein. Status aur notes badal kar Save karein. Search aur status filter lagane ke liye Search dabayein. Export results as CSV se applied filter ke saare results milte hain.
- Admin token expire hone par phir sign in karein. Shared device par Sign out karein. CSV mein customer data hota hai, isliye private rakhein.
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

Browser tests ke liye Google Chrome installed hona chahiye. Integration test 3192 par ek temporary Next server, local Supabase API/Auth test double aur in-memory PostgreSQL (PGlite) use karta hai. Live project ki zaroorat nahi hai. Port 3192 pehle free rakhein. Local tests ke baad live Supabase par ek test enquiry bhi zaroor karein.

3190 ka server chalta rehne dein. Dusre terminal mein isi folder se `npm run test:screens` chalayein. Screenshots `test-results/` mein milenge. Script 360, 768 aur 1440 px par home, popup aur service page check karti hai. Mobile bar alag viewport screenshot mein dikhega. Full-page screenshot mein use hide kiya hai taaki neeche ka content dekh sakein.

## 6. Vercel par deploy karein

1. Code apne private Git repo mein rakhein. `.env.local`, `.next`, `test-results` aur `node_modules` upload na karein.
2. [Vercel](https://vercel.com/new) mein repo import karein. Agar repo mein parent ScaleMerit folder ka content hai to Root Directory `website` choose karein. Agar repo ka root hi website hai to default rakhein.
3. Next.js preset aur project ka `npm run build` use karein. Static export select na karein. API aur admin ko server runtime chahiye.
4. Production Environment Variables mein step 3 ki pehli chaar values daalein. Public previews ke liye alag test database use karein. Deploy dabayein.
5. Deployment URL par form aur admin test karein. Mobile par Call aur WhatsApp ke links ka number bhi check karein.

## 7. BigRock se scalemerit.in connect karein

1. Vercel project → Settings → Domains mein `www.scalemerit.in` aur `scalemerit.in` dono add karein. www ko main domain rakhein. Root domain ko www par permanent redirect karein. [Vercel domain guide](https://vercel.com/docs/domains/working-with-domains/add-a-domain) mein current steps milenge.
2. [BigRock](https://myorders.bigrock.in) → Orders → scalemerit.in → DNS Records kholein. Pehle existing records ka backup lein. Agar nameservers kisi aur DNS provider ke hain to changes wahaan karein. [BigRock DNS help](https://www.bigrock.in/help/article/How-to-add-DNS-records-under-the-BigRock-DNS-panel) dekhein.
3. Vercel ke Domains panel se **isi project** ke values copy karein. Aam taur par root ke liye A record (host blank ya @) aur www ke liye CNAME (host www) hota hai. Ownership ke liye TXT maange to exact host aur value add karein. Sirf purane conflicting website records badlein. Mail ke MX, SPF, DKIM, DMARC aur doosre verification records na hatayein.
4. Save karne ke baad DNS update hone dein. Vercel mein dono domains ka status aur HTTPS certificate check karein. Phone par [www.scalemerit.in](https://www.scalemerit.in) aur bina www wala URL kholkar redirect test karein.
5. Supabase Authentication → URL Configuration mein Site URL `https://www.scalemerit.in` rakhein. Final domain par ek test enquiry bhej kar [admin](https://www.scalemerit.in/admin) se verify karein.

## Baad mein changes

- Services aur page copy ke liye `lib/services.ts`, sample screens ke liye `lib/industries.ts`, contact details ke liye `lib/site.ts` dekhein. Service ka naam badle to SQL requirement constraint aur icons bhi sync karein. Existing database ke liye nayi migration likhein.
- Original logo `public/logo-icon.png` mein hai. `npm run icons` se favicon, Apple icon aur share image dobara generate ho sakte hain.
- Launch se pehle privacy policy, follow-up process aur actual support terms ko apne business ke hisaab se review karein. Purani enquiries ko jab zaroorat na ho to authorised admin Supabase dashboard se delete kar sakta hai.

