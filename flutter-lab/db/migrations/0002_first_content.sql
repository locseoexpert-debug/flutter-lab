-- First content: prices, business details and guides. Change all of it later in the dashboard.
INSERT INTO settings (key,value) VALUES
('whatsapp','923146348900'),
('email','support@flutter-lab.com'),
('youtube','https://www.youtube.com/@flutterlabcom'),
('facebook','https://www.facebook.com/flutterlabcom'),
('instagram','https://www.instagram.com/flutterlabcom'),
('x','https://x.com/fluttermultan'),
('review_link','https://g.page/r/CS7P-iweLwk5ECE/review'),
('site_url','https://www.flutter-lab.com'),
('projects_count','50'),
('notify_email',''),
('mail_from',''),
('pk_sadapay_on','1'),
('pk_sadapay_title',''),
('pk_sadapay_number',''),
('pk_sadapay_iban',''),
('pk_nayapay_on','1'),
('pk_nayapay_title',''),
('pk_nayapay_number',''),
('pk_nayapay_iban',''),
('pk_hbl_on','1'),
('pk_hbl_title',''),
('pk_hbl_number',''),
('pk_hbl_iban',''),
('g_payoneer_on','1'),
('g_payoneer_email',''),
('g_usd_on','1'),
('g_usd_holder',''),
('g_usd_bank',''),
('g_usd_routing',''),
('g_usd_account',''),
('g_usd_type',''),
('g_usd_address',''),
('g_remitly_on','1'),
('g_remitly_name',''),
('g_remitly_bank',''),
('g_remitly_iban',''),
('g_remitly_phone','');
INSERT INTO products (market,sku,name,note,price,deposit,starting,unit,sort) VALUES
('global','app','Business app','Android and iPhone app, tested on your phone before the balance',295000,59000,0,'once',0),
('global','custom','Custom app','Quoted in writing after we agree the scope',750000,750000,1,'once',1),
('global','rescue','48-hour app rescue','Crash, store rejection or a build that no longer works',49000,49000,0,'once',2),
('global','m1','Mentorship, 1 month','',900,900,0,'month',3),
('global','m3','Mentorship, 3 months','',1900,1900,0,'3 months',4),
('global','m6','Mentorship, 6 months','',4900,4900,0,'6 months',5),
('global','m12','Mentorship, 1 year','',9900,9900,0,'year',6),
('pk','app','Business app','Android aur iPhone app. Baqi payment test ke baad',2999900,249900,0,'once',7),
('pk','custom','Custom app','Kaam likh kar tay hone ke baad quote',2999900,2999900,1,'once',8),
('pk','rescue','48-hour app rescue','Crash, store rejection ya purani app jo ab nahi chalti',999900,999900,0,'once',9),
('pk','care','App care plan','Optional. Updates, chhoti tabdeeliyan aur backup',1499900,1499900,0,'month',10),
('pk','m1','Mentorship, 1 month','',179900,179900,0,'month',11),
('pk','m3','Mentorship, 3 months','',499900,499900,0,'3 months',12),
('pk','m6','Mentorship, 6 months','',999900,999900,0,'6 months',13),
('pk','m12','Mentorship, 1 year','',1999900,1999900,0,'year',14);
INSERT INTO posts (market,slug,title,seo_title,description,answer,body,faq,checked,status) VALUES ('pk','mobile-app-development-cost-pakistan','Mobile app development cost in Pakistan: published prices compared','Mobile App Development Cost in Pakistan: Prices Compared','What agencies in Pakistan publish for a simple and a business app, side by side with links, plus running costs and how to get a clear quote.','Agencies in Pakistan publish prices from about PKR 150,000 for a simple app and PKR 400,000 to 1,500,000 for a business app with logins and payments. Flutter Lab’s ready business package is {app}, because it starts from a tested base instead of an empty page.','| Company | Simple app (PKR) | Business app (PKR) | Time for a simple app | Source |
|---|---|---|---|---|
| Hubsol | 150,000 to 400,000 | 400,000 to 1,200,000 | 4 to 8 weeks | [Read the page](https://www.hubsol.com/blog/mobile-app-development-cost-in-pakistan-2026.html) |
| Infusible Coder | 150,000 to 400,000 | 500,000 to 1,200,000 (booking app) | Not shown | [Read the page](https://infusiblecoder.com/blog/what-does-it-cost-to-build-a-mobile-app-in-pakistan/) |
| Metatech | 225,000 to 450,000 | 325,000 to 1,050,000 (online shop) | 1 to 3 months | [Read the page](https://metatech-official.com/blog/how-much-does-mobile-app-development-cost-in-pakistan-a-complete-pricing-guide/) |
| Ezitech | 250,000 to 600,000 | 600,000 to 1,500,000 | 6 to 10 weeks | [Read the page](https://ezitech.org/mobile-app-development-cost-in-pakistan/) |

## Why the prices are so far apart

These companies are not selling the same thing. One figure is for a catalogue with no login. Another includes design meetings, a custom backend and two kinds of user. Before you compare numbers, compare lists: screens, user types, payments and who enters the content.

The second type of user is the usual surprise. An app for customers is one app. Add a rider or a doctor who signs in and sees other screens, and you have ordered nearly two.

## Why a small package can cost much less

Our business package costs {app} because most shops need the same parts: a menu or catalogue, a basket or booking, order messages and a price panel. Those parts already exist and are tested. We put in your brand, products and rules.

The limit is honest too. If you need something nobody has built before, such as live maps for fifty riders or a link to your accounts software, a package is the wrong choice. You then need a written quote for custom work.

## Costs after launch

Google charges USD 25 once for a Play Store account, and Apple charges USD 99 a year. Hosting depends on use. Several agencies suggest keeping 15 to 20% of the build price each year for updates. Ask who pays each of these before you sign.

## Seven questions for any quote

Which screens are included? How many kinds of user? Who adds products and photos? In whose name are the store accounts? When do I test on my own phone? Do I receive the source code? What happens if I do not approve the test version?','What is the cheapest way to start?
List only what the customer must do on the first day. For most shops that is three things: look, order and get a confirmation. Everything else can wait for the second version.

Is Android only cheaper?
With Flutter one code base makes both apps, so the saving is small. You save mainly the yearly Apple fee and the time for its review.

Should I pay everything at the beginning?
No. Pay in steps that match something you can see. With us you pay {deposit} first and {balance} after you test the app.','2026-12-30','published');
INSERT INTO posts (market,slug,title,seo_title,description,answer,body,faq,checked,status) VALUES ('pk','flutter-course-fees-lahore','Flutter course fees in Lahore: what institutes publish','Flutter Course Fees in Lahore: Published Prices Compared','Flutter course fees in Lahore, side by side: published price, length and link for each institute, plus how to choose without wasting money.','Few Lahore institutes show a price. Of those we could read, Ideo College asks Rs 25,000 for three months and NexusBerry Rs 45,000 for five. Leart shows Rs 15,000, but only for enrolment. Flutter Lab is an online mentorship at {mentorship} a month, not a full course.','| Institute | Published fee | Length | Note | Source |
|---|---|---|---|---|
| Ideo College | From Rs 25,000 | 3 months | At Arfa Tower, weekend evenings | [Read the page](https://ideocollege.com/android-development-with-flutter-course/) |
| Leart Training Center | Rs 15,000 enrolment | 6 months | Ask what is added after enrolment | [Read the page](https://learttrainings.com/trainings/mobile-app-development-course-lahore/) |
| NexusBerry | Rs 45,000 | 5 months | Small batches | [Read the page](https://nexusberry.com/nexusberry-fee-structure) |

## Price per month tells you little

Rs 25,000 for three months and Rs 45,000 for five come to nearly the same each month. The teaching hours may be very different. Ask how many hours you get in total, then divide the full fee by that number.

## Visit before you pay

Sit in for half an hour. Look at the students’ screens, not at the teacher’s. If they are all on the same line, they are copying. If they are on different lines and somebody is walking around helping, that is a class.

## Free places to try first

Saylani and Bano Qabil teach at no cost to people who are selected. They have entry tests and waiting times. Apply to both, and study Dart from the official documentation while you wait.

## Where we fit

We are not a replacement for a first course. We suit people who know the basics and need someone to read their code. Look at our public projects on GitHub before you decide.','Do I need a certificate?
It helps in some offices and matters little to software companies and clients abroad. A finished app with clean code says more.

Can I learn Flutter free?
Yes. The official documentation is free and very good. You pay for structure, for help and for somebody who notices when you stop.

Why is my institute not in the table?
We list a fee only when we can read it on the institute’s own page. PNY Trainings, for example, teaches Flutter in Lahore, but we did not find a fee. Ask directly and compare the total.','2026-12-30','published');
INSERT INTO posts (market,slug,title,seo_title,description,answer,body,faq,checked,status) VALUES ('global','how-much-does-a-small-business-app-cost','How much does a small business app cost?','Small Business App Cost: Published Prices Compared','What a small business pays for an app: one-time builds, monthly app platforms and running costs, with published prices and links.','A simple business app from a small studio usually has a published price between $1,500 and $5,000. Monthly app platforms start lower but never stop charging. Our ready business app is {app}, once. On top of any build, Apple charges $99 a year and Google $25 once.','| What you buy | Published price | How you pay | Source |
|---|---|---|---|
| Flutter Lab business app | {app} | Once, {deposit} first | [Our price page](/pricing/) |
| Rivensoft small app package | $1,500 | Once | [Clutch listing](https://clutch.co/profile/rivensoft-infotech-private/mobile-app-dev-package) |
| Pixcile small app package | $2,899 | Once | [Clutch listing](https://clutch.co/profile/pixcile-technologies/mobile-app-dev-package) |
| TechInfini starter package | $4,999 | Once | [Clutch listing](https://clutch.co/profile/techinfini-solutions/mobile-app-dev-package) |
| UpMenu mobile app module | $49 | Each month, each location | [UpMenu pricing](https://www.upmenu.com/pricing) |
| ChowNow Launch, for restaurants | $229 | Each month | [Capterra](https://www.capterra.com/p/229841/ChowNow/pricing/) |

## A price means nothing without a list

Two quotes for $3,000 can be two different jobs. Ask each company for the same five things: the screens, the kinds of user, who adds your products, who owns the code, and what happens after launch. The cheap quote is often missing the second kind of user. A customer app plus a driver app is nearly two apps.

## Monthly platform or one-time build

Do the sum over three years. A $229 monthly plan comes to $8,244 before add-ons. In return, somebody else runs the servers, adds features and answers the phone. If you want that, it can be good value.

A one-time build makes sense when your needs are steady and you want to own the result. You still need someone to update the app when Apple and Google change their rules, so keep a little money aside each year.

## Costs people forget

- Apple Developer Program: $99 each year, in your name.
- Google Play account: $25, one time.
- Your time: photos, prices and testing. Plan two or three evenings.
- Card fees, if customers pay inside the app. The payment company charges these, not us.

## How to compare quotes in ten minutes

Write down the three things a customer must be able to do on the first day. Send the same note to every company. Cross out any reply that gives a price without asking you a question.','What is the cheapest way to get an app?
Start with the three things a customer must do on day one. Every screen you remove from the first version saves money and time.

Is an iPhone app more expensive?
With Flutter one code base makes both apps, so there is little difference in the build. The yearly Apple fee is the main extra cost.

Do I have to pay monthly?
Not for our business app. It is a one-time price. Store fees and any service you choose to connect are paid to those companies.','2027-01-02','published');
INSERT INTO posts (market,slug,title,seo_title,description,answer,body,faq,checked,status) VALUES ('global','pay-a-developer-abroad-payoneer-bank-transfer-remitly','How to pay a developer abroad: Payoneer, US bank transfer or Remitly','Pay a Developer Abroad: Payoneer, ACH or Remitly','Three ways to pay an overseas developer from the US, what each one needs from you, and how to keep your money safe.','For most US businesses the easiest way is a Payoneer invoice or a normal US bank transfer to a USD receiving account. Remitly works when you have no business account. Whichever you use, pay a small deposit first and the rest after you have tested the app.','| Method | Best when | What you need | What you keep as proof |
|---|---|---|---|
| Payoneer invoice | You want a proper invoice and a payment link | The link we send you | Invoice and payment email |
| US bank transfer (ACH) | You pay suppliers from your bank already | Account and routing number from your invoice | Bank statement |
| Remitly | You pay as a person, not a company | A Remitly account with your ID checked | Transfer receipt |

## Payoneer invoice

We send a payment request with the amount and the job written on it. You open the link and choose how to pay. Payoneer shows its fee before you confirm, and the options depend on your country.

## US bank transfer

Payoneer and similar services can give a business abroad a USD receiving account. For you it looks like paying a local supplier. ACH transfers usually take a few working days, so send it a little before the date you need.

## Remitly

Remitly sends money from a person or a small business to a bank account in Pakistan. New accounts have sending limits until your documents are checked. Look at the exchange rate and the fee before you send.

## Keep your money safe

- Get the scope in writing before the deposit. Screens, dates and price.
- Pay account details only from the invoice page, never from a new email that says the bank changed. If that happens, call or message us first.
- Hold the balance until the app runs on your own phone.
- Make sure the store accounts are in your name.','Can I pay by credit card?
Sometimes. Payoneer may offer card payment on the invoice, depending on your country. You will see it on the payment page.

Do I need to give you my bank details?
No. You send money to us, so we never need your account number, card number or password.

When do I pay the balance?
After you have tested the app on your own phone, around day 5, and told us you are happy with it.','2027-01-02','published');
INSERT INTO posts (market,slug,title,seo_title,description,answer,body,faq,checked,status) VALUES ('global','own-restaurant-app-or-delivery-platform','Your own restaurant app or a delivery platform?','Own Restaurant App vs Delivery Platforms: When It Pays','When your own ordering app saves money, when it does not, and how to move regular customers without losing new ones.','Keep the delivery platforms for new customers and use your own app for regulars. The platform finds people who do not know you. Your app saves the commission on people who already do. If you get fewer than about ten direct orders a day, start with a simple order page.','## What each one is good at

A delivery platform is an advert that also takes the order. You pay for that on every order, including the family that has eaten with you every Friday for six years.

Your own app finds nobody by itself. Its job is the second order, and the fiftieth.

## Do the sum with your own numbers

Take last month''s platform orders. Mark the ones from customers you recognise. Multiply their total by your commission rate. That is what the app can save you in a good month, and no more than that.

Say 200 repeat orders at $28 each, with a 25% commission. That is $1,400 a month. Against a one-time price of {app}, the app has paid for itself in the third month. With 30 repeat orders, it takes more than a year.

## Three options, three price shapes

| Option | You pay | Good when |
|---|---|---|
| Delivery platform | A share of each order | You need new customers now |
| Ordering service by the month | From $49 for one module at [UpMenu](https://www.upmenu.com/pricing) to $229 at [ChowNow](https://www.capterra.com/p/229841/ChowNow/pricing/) | You want support and marketing tools included |
| Your own app | Once, {app} with us | You have regulars and want to own the app |

## How to move regulars over

Put a card with a QR code in every bag. Offer something small on the first direct order, like a free side. Say it at the counter. Then count: direct orders this month against last month. If the number does not move in eight weeks, the card or the offer needs work, not the app.','Should I leave the delivery platforms?
Not on the first day. Run both and compare them each month.

Who delivers the food?
Your own drivers, or customers collect. Live driver tracking is a separate job and we quote it first.

Does the app connect to my till system?
Not in the fixed package. Orders arrive as a clear message. If you need a till connection, we check whether your system allows it and quote for it.','2027-01-02','published');
INSERT INTO posts (market,slug,title,seo_title,description,answer,body,faq,checked,status) VALUES ('pk','foodpanda-commission-ya-apni-restaurant-app','Foodpanda commission ya apni restaurant app: hisaab kya kehta hai','Foodpanda Commission vs Own Restaurant App: The Maths','Foodpanda commission aur apni app ka seedha hisaab, kab faida hai, kab nahi, aur purane customers ko apni app par kaise laayen.','Dono rakhein. Foodpanda naye customers laata hai. Apni app purane customers par commission bachati hai. Agar mahine mein 150 purane customers 1,500 ka order karte hain to 25% commission PKR 56,250 banta hai. Hamari app {app} ki hai, sirf ek dafa.','## Pehle apna hisaab karein

Pichhle mahine ke Foodpanda orders dekhein. Un mein se woh orders alag karein jo purane customers ke hain. Un ka total apne commission rate se multiply karein. Yehi woh raqam hai jo apni app bacha sakti hai.

| Purane customers ke orders | Average bill | 25% commission |
|---|---|---|
| 50 | PKR 1,500 | PKR 18,750 |
| 150 | PKR 1,500 | PKR 56,250 |
| 300 | PKR 1,500 | PKR 112,500 |

Dawn ki [September 2025 ki report](https://www.dawn.com/news/1941812) ke mutabiq Foodpanda ka average commission 25% hai. Aap ka rate alag ho sakta hai, is liye apna agreement dekhein.

## Kab apni app na banwayen

Agar din mein das se kam delivery orders hain, ya zyada customers sirf guzarte hue aate hain, to abhi app ki zaroorat nahi. Ek simple menu page aur WhatsApp button kaafi hai.

## Customers ko apni app par kaise laayen

Har bag mein QR card daalein. Pehle direct order par chhoti si cheez free dein, jaise fries ya raita. Counter par bhi batayen. Phir ginein: is mahine direct orders kitne barhe. Do mahine mein farq na aaye to offer badlein.','Kya app mein commission hai?
Nahi. App ek dafa ki qeemat hai. Har order par koi fee nahi.

Rider kaun dega?
Rider aap ke apne honge. Order WhatsApp par address aur phone number ke saath aata hai.

Kitne din mein tayyar hogi?
Menu aur photos milne ke baad 7 se 10 din. Play Store aur App Store ka review time is se alag hai.','2027-01-02','published');
