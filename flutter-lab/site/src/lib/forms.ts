import type { Market } from './market';
export type Field = { n: string; l: string; t?: 'text' | 'email' | 'tel' | 'url' | 'area' | 'radio' | 'select'; req?: boolean; hint?: string; ph?: string; ac?: string; max?: number; opts?: [string, string, string?][] };
export type FormDef = { kind: string; button: string; steps: { title: string; fields: Field[] }[]; creates?: 'order' };
const tradeField = (pk: boolean): Field => ({ n: 'trade', l: pk ? 'Aap ka kaam kya hai?' : 'What kind of business is it?', t: 'select', req: true });
const pkPay: Field = { n: 'pay', l: 'Payment kahan se karenge?', t: 'radio', req: true, opts: [['sadapay', 'SadaPay', 'SadaPay ya Raast'], ['nayapay', 'NayaPay', 'NayaPay ya Raast'], ['hbl', 'HBL bank account', 'Kisi bhi bank se transfer']] };
const usPay: Field = { n: 'pay', l: 'How would you like to pay?', t: 'radio', req: true, opts: [['payoneer', 'Invoice through Payoneer', 'You get an invoice and a payment link by email'], ['usd_bank', 'US bank transfer', 'Our USD account details are on your invoice'], ['remitly', 'Remitly', 'You send from your Remitly account'], ['later', 'Decide later', 'We start with the quote']] };
const gName: Field = { n: 'name', l: 'Your name', req: true, ac: 'name', max: 80 }, gEmail: Field = { n: 'email', l: 'Email', t: 'email', req: true, ac: 'email', max: 120 };
const gPhone: Field = { n: 'phone', l: 'Phone or WhatsApp', t: 'tel', ac: 'tel', hint: 'Optional. Include the country code.', max: 30 };
const pName: Field = { n: 'name', l: 'Aap ka naam', req: true, ac: 'name', max: 80 }, pPhone: Field = { n: 'phone', l: 'WhatsApp number', t: 'tel', req: true, ac: 'tel', ph: '03XX XXXXXXX', hint: 'Isi number par order ki baat hogi.', max: 30 };
const pEmail: Field = { n: 'email', l: 'Email', t: 'email', ac: 'email', hint: 'Zaroori nahi.', max: 120 };
export const forms: Record<Market, Record<string, FormDef>> = {
  global: {
    quote: { kind: 'quote', button: 'Send and get my quote', steps: [
      { title: 'Your project', fields: [
        { n: 'need', l: 'What do you need?', t: 'radio', req: true, opts: [['app', 'The business app', '{app}, once. Ready in 7 to 10 days'], ['custom', 'Something custom', 'From {custom}, quoted in writing'], ['rescue', 'Fix my existing app', '{rescue}, 48 hours'], ['unsure', 'I am not sure yet', 'Tell us about it and we will say']] },
        tradeField(false), { n: 'business', l: 'Business name', req: true, ac: 'organization', max: 100 },
        { n: 'message', l: 'What must a customer be able to do in the app on day one?', t: 'area', req: true, ph: 'For example: see the menu, order for pickup, choose a time.', max: 1500 }] },
      { title: 'Where to reach you', fields: [gName, gEmail, gPhone, { n: 'place', l: 'Country', req: true, ac: 'country-name', max: 60 }, { n: 'link', l: 'Website or social page', hint: 'Optional. It helps us match your brand.', max: 200 }] },
      { title: 'Invoice and payment', fields: [usPay, { n: 'invoice_to', l: 'Name or company on the invoice', hint: 'Leave empty to use your business name.', max: 120 }] }] },
    mentorship: { kind: 'mentorship', creates: 'order', button: 'Join and see payment details', steps: [
      { title: 'Your plan', fields: [{ n: 'need', l: 'Choose a plan', t: 'radio', req: true, opts: [['m1', '1 month', '{m1}'], ['m3', '3 months', '{m3}'], ['m6', '6 months', '{m6}'], ['m12', '1 year', '{m12}']] }, { n: 'message', l: 'What have you built so far?', t: 'area', req: true, ph: 'One or two sentences. “Nothing yet” is a fine answer.', max: 1000 }] },
      { title: 'About you', fields: [gName, gEmail, { n: 'github', l: 'GitHub username', hint: 'We add you to the shared projects with this name.', max: 60 }, { n: 'place', l: 'Country', req: true, ac: 'country-name', max: 60 }, { ...usPay, opts: usPay.opts!.slice(0, 3) }] }] },
    screens: { kind: 'screens', button: 'Draw my two screens', steps: [{ title: 'About your business', fields: [tradeField(false), { n: 'business', l: 'Business name', req: true, ac: 'organization', max: 100 }, { n: 'link', l: 'Website, menu or social page', req: true, max: 200 }, gName, gEmail] }] },
    website: { kind: 'website', button: 'Check my website', steps: [{ title: 'Your website', fields: [{ n: 'link', l: 'Website address', req: true, ph: 'example.com', max: 200 }, { n: 'message', l: 'What should the website do better?', t: 'area', max: 800, hint: 'Optional.' }, gName, gEmail] }] },
  },
  pk: {
    order: { kind: 'order', creates: 'order', button: 'Order number lein', steps: [
      { title: 'App ki maloomat', fields: [
        { n: 'need', l: 'Kya chahiye?', t: 'radio', req: true, opts: [['app', 'Business app', '{app}. Shuru {deposit} se'], ['rescue', 'Purani app theek karni hai', '{rescue}, 48 ghante'], ['custom', 'Custom app', '{custom} se shuru, pehle quote'], ['care', 'App care plan', '{care} mahina']] },
        tradeField(true), { n: 'business', l: 'Dukan ya business ka naam', req: true, ac: 'organization', max: 100 },
        { n: 'message', l: 'App mein kya hona chahiye?', t: 'area', max: 1500, hint: 'Zaroori nahi. Baad mein WhatsApp par bhi bata sakte hain.', ph: 'Misal: menu, delivery area, cash on delivery.' }] },
      { title: 'Rabta aur payment', fields: [pName, pPhone, { n: 'place', l: 'Sheher', req: true, ac: 'address-level2', max: 60 }, pEmail, pkPay] }] },
    mentorship: { kind: 'mentorship', creates: 'order', button: 'Join karein', steps: [
      { title: 'Plan', fields: [{ n: 'need', l: 'Plan chunein', t: 'radio', req: true, opts: [['m1', '1 mahina', '{m1}'], ['m3', '3 mahine', '{m3}'], ['m6', '6 mahine', '{m6}'], ['m12', '1 saal', '{m12}']] }, { n: 'message', l: 'Ab tak kya seekha ya banaya hai?', t: 'area', req: true, ph: 'Ek do lines. “Abhi kuch nahi” bhi theek hai.', max: 1000 }] },
      { title: 'Aap ki maloomat', fields: [pName, pPhone, { ...pEmail, req: true, hint: 'Zoom link isi email par aayega.' }, { n: 'github', l: 'GitHub username', hint: 'Projects ka access isi naam par milega.', max: 60 }, { n: 'place', l: 'Sheher', req: true, max: 60 }, pkPay] }] },
    screens: { kind: 'screens', button: 'Meri 2 screens banayein', steps: [{ title: 'Aap ka business', fields: [tradeField(true), { n: 'business', l: 'Dukan ya business ka naam', req: true, max: 100 }, pName, pPhone, { n: 'place', l: 'Sheher', req: true, max: 60 }, { n: 'link', l: 'Facebook page, Instagram ya menu link', hint: 'Zaroori nahi.', max: 200 }] }] },
    website: { kind: 'website', button: 'Website check karein', steps: [{ title: 'Aap ki website', fields: [{ n: 'link', l: 'Website address', req: true, ph: 'example.pk', max: 200 }, pName, pPhone, { n: 'message', l: 'Website mein kya masla hai?', t: 'area', max: 800, hint: 'Zaroori nahi.' }] }] },
  },
};
export const payNames: Record<string, string> = { payoneer: 'Payoneer', usd_bank: 'US bank transfer', remitly: 'Remitly', later: 'Decide later', sadapay: 'SadaPay', nayapay: 'NayaPay', hbl: 'HBL bank' };
