// What each trade's example app shows. Prices here are examples inside the drawn phone, not our prices.
export type Item = [emoji: string, name: string, price: number];
export type Trade = { label: string; kind: 'order' | 'book'; tone: string; items: Item[]; line: string; place: string };
const RUST = '#B84A2C', GREEN = '#166534', INK = '#181B22', BRIGHT = '#E0482F', CLAY = '#57534E';
const t = (label: string, kind: 'order' | 'book', tone: string, place: string, line: string, items: Item[]): Trade => ({ label, kind, tone, items, line, place });

export const globalTrades: Record<string, Trade> = {
  'restaurant-ordering-app': t('Restaurant', 'order', RUST, 'Harbor Street Grill', 'Delivery or pickup', [['1f354', 'House burger', 13.5], ['1f355', 'Margherita, 12 in', 17], ['1f957', 'Market salad', 11], ['1f964', 'Iced tea', 4]]),
  'salon-barber-booking-app': t('Salon or barber', 'book', INK, 'Oak and Comb', 'Pick a service and a chair', [['1f488', 'Cut and beard', 42], ['1f487', 'Haircut', 30], ['1f485', 'Gel manicure', 45], ['1f486', 'Facial', 70]]),
  'home-services-app': t('Home services', 'book', GREEN, 'Ridgeline Plumbing', 'Same-day slots', [['1f527', 'Leak repair', 120], ['1f6bf', 'Drain clearing', 145], ['1f50c', 'Socket or switch', 95], ['2744-fe0f', 'AC service', 135]]),
  'gym-studio-app': t('Gym or studio', 'book', INK, 'North Dock Fitness', 'Classes this week', [['1f3cb-fe0f', 'Strength, 45 min', 18], ['1f9d8', 'Morning yoga', 15], ['1f94a', 'Boxing basics', 20], ['1f6b4', 'Ride', 16]]),
  'clinic-appointment-app': t('Clinic', 'book', GREEN, 'Elm Park Dental', 'Book a visit', [['1f9b7', 'Checkup and clean', 110], ['1fa7a', 'New patient visit', 90], ['1f441-fe0f', 'Eye exam', 85], ['1f489', 'Flu shot', 35]]),
  'boutique-shop-app': t('Shop or boutique', 'order', BRIGHT, 'Marlow Supply', 'New this week', [['1f457', 'Linen dress', 78], ['1f45f', 'Court sneaker', 92], ['1f45c', 'Day tote', 64], ['1f9e3', 'Wool scarf', 38]]),
  'grocery-delivery-app': t('Grocery store', 'order', GREEN, 'Corner & Vine', 'Delivery from 4 pm', [['1f951', 'Avocados, 4', 5], ['1f95b', 'Whole milk', 4.2], ['1f35e', 'Sourdough loaf', 6.5], ['1f9c0', 'Aged cheddar', 8]]),
  'bakery-cafe-app': t('Bakery or café', 'order', RUST, 'Early Bird Bakery', 'Order ahead', [['1f382', 'Birthday cake', 48], ['1f950', 'Butter croissant', 4.5], ['2615', 'Flat white', 4.8], ['1f369', 'Ring doughnut', 3.5]]),
  'real-estate-app': t('Real estate', 'book', INK, 'Lakeside Homes', 'Viewings this weekend', [['1f3e1', '3-bed house', 2400], ['1f3e2', '2-bed apartment', 1650], ['1f3d8-fe0f', 'Town house', 2100], ['1f511', 'Studio', 1100]]),
  'tutoring-school-app': t('School or tutor', 'book', BRIGHT, 'Maple Learning', 'Lessons and classes', [['1f4d0', 'Math, 1 hour', 45], ['1f4da', 'Reading club', 25], ['1f3b9', 'Piano lesson', 50], ['1f9ea', 'Science lab', 35]]),
  'car-rental-app': t('Car rental', 'book', RUST, 'Coastline Rentals', 'Choose your dates', [['1f697', 'Compact, 1 day', 49], ['1f699', 'SUV, 1 day', 89], ['1f690', 'Van, 1 day', 110], ['1f6f5', 'Scooter, 1 day', 35]]),
  'wholesale-ordering-app': t('Wholesale', 'order', INK, 'Union Trade Supply', 'Approved buyers only', [['1f4e6', 'Cups, case of 1,000', 62], ['1f9fb', 'Paper towels, 24', 41], ['1f9f4', 'Hand soap, 12', 36], ['1f9e4', 'Gloves, 10 boxes', 58]]),
};
export const pkTrades: Record<string, Trade> = {
  'restaurant-food-delivery-app': t('Restaurant', 'order', RUST, 'Shahi Dastarkhwan', 'Delivery ya pickup', [['1f354', 'Zinger burger', 550], ['1f355', 'Large pizza', 1690], ['1f35b', 'Chicken karahi, half', 1450], ['1f964', 'Mint margarita', 280]]),
  'grocery-karyana-mart-app': t('Grocery, karyana', 'order', GREEN, 'Al-Madad Mart', 'Aaj shaam delivery', [['1f35a', 'Basmati rice, 5 kg', 1850], ['1f95b', 'Milk pack, 1 L', 360], ['1f95a', 'Eggs, 12', 340], ['1f33b', 'Sunflower oil, 1 L', 560]]),
  'pharmacy-medicine-delivery-app': t('Pharmacy', 'order', GREEN, 'Sehat Pharmacy', 'Parchi ki photo bhejein', [['1f48a', 'Vitamin C, 20', 320], ['1f9f4', 'Cough syrup', 210], ['1fa79', 'First aid kit', 1150], ['1f321-fe0f', 'Thermometer', 650]]),
  'clinic-doctor-appointment-app': t('Clinic', 'book', INK, 'Shifa Family Clinic', 'Token ya time lein', [['1fa7a', 'General checkup', 1500], ['1f9b7', 'Dental visit', 2500], ['1f476', 'Child specialist', 2000], ['1f9ea', 'Lab test', 900]]),
  'clothing-fashion-ecommerce-app': t('Clothing brand', 'order', BRIGHT, 'Rang Studio', 'New lawn collection', [['1f457', 'Lawn 3-piece', 5900], ['1f454', 'Cotton kurta', 3200], ['1f45c', 'Hand bag', 4500], ['1f460', 'Khussa', 2800]]),
  'bakery-sweets-cake-order-app': t('Bakery, sweets', 'order', RUST, 'Mithaas Bakers', 'Same day cake', [['1f382', 'Birthday cake, 2 lb', 2200], ['1f36e', 'Sohan halwa, 1 kg', 1600], ['1f36a', 'Nan khatai, 1 kg', 1200], ['1f9c1', 'Cupcakes, 6', 900]]),
  'real-estate-property-app': t('Property dealer', 'book', INK, 'Gulistan Estates', 'Visit ka time lein', [['1f3e1', '5 marla house', 45000], ['1f3e2', '2-bed flat', 38000], ['1f3ec', 'Shop, main road', 60000], ['1f511', 'Upper portion', 32000]]),
  'salon-beauty-booking-app': t('Salon, parlour', 'book', BRIGHT, 'Noor Beauty Salon', 'Service aur time chunein', [['1f487', 'Haircut', 1200], ['1f485', 'Mehndi', 2500], ['1f484', 'Party makeup', 7500], ['1f486', 'Facial', 3000]]),
  'school-academy-management-app': t('School, academy', 'book', GREEN, 'Iqra Academy', 'Parents ke liye', [['1f4b0', 'Monthly fee', 3500], ['1f4da', 'Homework, class 7', 0], ['1f4dd', 'Test result', 0], ['1f68c', 'Van fee', 4000]]),
  'wholesale-b2b-distribution-app': t('Wholesale', 'order', INK, 'Bismillah Traders', 'Sirf dukandaron ke liye', [['1f4e6', 'Soap, 1 carton', 7200], ['1f9c3', 'Juice, 24 pack', 1900], ['1f36c', 'Candy, 12 jars', 3600], ['1f6e2-fe0f', 'Oil, 16 L tin', 8400]]),
  'courier-rider-gps-app': t('Courier', 'book', RUST, 'Tez Parcel', 'Same city parcel', [['1f4e6', 'Parcel, 1 kg', 250], ['1f4c4', 'Documents', 200], ['1f6f5', 'Urgent, 2 hours', 450], ['1f4b5', 'Cash on delivery', 300]]),
  'car-rental-booking-app': t('Rent a car', 'book', INK, 'Safar Rent a Car', 'With driver ya without', [['1f697', 'Corolla, 1 day', 6500], ['1f699', 'SUV, 1 day', 14000], ['1f690', 'Hiace, 1 day', 15000], ['2708-fe0f', 'Airport drop', 3500]]),
  'electronics-mobile-shop-app': t('Mobile shop', 'order', BRIGHT, 'Digital Point', 'PTA approved', [['1f4f1', 'Phone, 128 GB', 54999], ['1f3a7', 'Headphones', 4200], ['1f50b', 'Power bank', 3800], ['231a', 'Smart watch', 6500]]),
  'dairy-milk-meat-delivery-app': t('Milk, meat', 'order', GREEN, 'Gaon Dairy', 'Subah 7 baje delivery', [['1f95b', 'Fresh milk, 2 L', 440], ['1f36f', 'Dahi, 1 kg', 260], ['1f357', 'Chicken, 1 kg', 720], ['1f9c8', 'Desi ghee, 1 kg', 3200]]),
  'travel-hajj-umrah-agency-app': t('Travel, Umrah', 'book', GREEN, 'Madni Travels', 'Package dekhein', [['1f54b', 'Umrah, 15 days', 285000], ['2708-fe0f', 'Air ticket help', 2000], ['1f3d4-fe0f', 'Hunza, 5 days', 48000], ['1f6c2', 'Visa service', 9000]]),
  'gym-fitness-club-app': t('Gym', 'book', INK, 'Iron House Gym', 'Ladies aur gents timing', [['1f3cb-fe0f', 'Monthly fee', 4000], ['1f94a', 'Boxing class', 1200], ['1f9d8', 'Ladies yoga', 1000], ['1f468-200d-1f3eb', 'Personal trainer', 9000]]),
  'home-services-handyman-app': t('Home repair', 'book', RUST, 'Ghar Theek', 'Karigar ghar par', [['2744-fe0f', 'AC service', 2500], ['1f527', 'Plumber visit', 1200], ['1f50c', 'Electrician', 1200], ['1f9f9', 'Deep cleaning', 6500]]),
  'laundry-tailoring-pickup-app': t('Laundry, tailor', 'book', BRIGHT, 'Saaf Laundry', 'Ghar se pickup', [['1f455', 'Wash and press', 120], ['1f9e5', 'Coat dry clean', 900], ['1f6cf-fe0f', 'Bed sheet set', 450], ['1faa1', 'Suit stitching', 2200]]),
  'water-gas-cylinder-delivery-app': t('Water, gas', 'order', GREEN, 'Zamzam Water', 'Khali bottle wapas', [['1f4a7', '19 L bottle', 180], ['1f9ca', 'Ice, 5 kg', 250], ['1f525', 'LPG, 11.8 kg', 3400], ['1f6b0', 'Dispenser pump', 950]]),
  'furniture-hardware-store-app': t('Furniture, hardware', 'order', INK, 'Chiniot Furniture', 'Made to order', [['1f6cb-fe0f', '5-seater sofa', 85000], ['1f6cf-fe0f', 'Bed set', 110000], ['1fa91', 'Dining chair', 9500], ['1f6aa', 'Solid door', 32000]]),
};
export const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
export const cash = (n: number, pk: boolean) => (pk ? 'Rs ' + n.toLocaleString('en-US') : '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0 }));

const top = (t: Trade, name: string, sub: string) => `<div class="ph-top" style="background:${t.tone}"><span class="ph-time">9:41</span><b data-shop>${esc(name)}</b><small>${esc(sub)}</small></div>`;
/** One drawn phone screen. The same function draws it on the server and, in the live demo, in the browser. */
export function screen(t: Trade, view: 'menu' | 'next' | 'slip', pk: boolean, name = t.place): string {
  const book = t.kind === 'book', two = t.items.slice(0, 2), sum = two.reduce((a, i) => a + i[2], 0);
  if (view === 'menu') return top(t, name, t.line) + `<ul class="ph-list">${t.items.map((i) => `<li><img src="/img/e/${i[0]}.webp" alt="" width="96" height="96" loading="lazy"><span><b>${esc(i[1])}</b><small>${i[2] ? cash(i[2], pk) : pk ? 'Dekhein' : 'View'}</small></span><i style="background:${t.tone}">${book ? '›' : '+'}</i></li>`).join('')}</ul><div class="ph-bar"><span>${book ? (pk ? 'Time chunein' : 'Pick a time') : pk ? 'Cart dekhein' : 'View basket'}</span><span>${book ? '' : cash(sum, pk)}</span></div>`;
  if (view === 'next' && book) return top(t, name, t.items[0][1]) + `<div class="ph-pad"><p>${pk ? 'Din chunein' : 'Choose a day'}</p><div class="ph-days">${(pk ? ['Aaj', 'Kal', 'Sat', 'Sun'] : ['Thu', 'Fri', 'Sat', 'Mon']).map((d, n) => `<span${n === 1 ? ` style="background:${t.tone};color:#fff"` : ''}>${d}</span>`).join('')}</div><p>${pk ? 'Time chunein' : 'Choose a time'}</p><div class="ph-times">${['9:00', '10:30', '11:15', '1:00', '2:45', '4:30', '5:15', '6:00'].map((d, n) => `<span${n === 5 ? ` style="background:${t.tone};color:#fff"` : n === 2 ? ' class="off"' : ''}>${d}</span>`).join('')}</div></div><div class="ph-bar"><span>${pk ? 'Book karein, 4:30' : 'Book 4:30'}</span></div>`;
  if (view === 'next') return top(t, name, pk ? 'Aap ka order' : 'Your order') + `<div class="ph-pad"><div class="ph-sum">${two.map((i) => `<div><span>${esc(i[1])}</span><span>${cash(i[2], pk)}</span></div>`).join('')}<div><b>Total</b><b>${cash(sum, pk)}</b></div></div><p>${pk ? 'Address' : 'Deliver to'}</p><div class="ph-field">${pk ? 'Gulgasht Colony, Multan' : '14 Walnut Street'}</div><p>${pk ? 'Payment' : 'Pay with'}</p><div class="ph-days"><span style="background:${t.tone};color:#fff">${pk ? 'Cash' : 'Card'}</span><span>${pk ? 'Wallet' : 'On pickup'}</span></div></div><div class="ph-bar"><span>${pk ? 'Order karein' : 'Place order'}</span></div>`;
  return slip(t, pk, name);
}
/** The message the owner receives. */
export function slip(t: Trade, pk: boolean, name = t.place): string {
  const book = t.kind === 'book', two = t.items.slice(0, 2), sum = two.reduce((a, i) => a + i[2], 0);
  const rows = book ? [t.items[0][1], pk ? 'Kal, 4:30 pm' : 'Friday, 4:30 pm'] : two.map((i) => '1 x ' + i[1] + '  ' + cash(i[2], pk));
  return `<div class="slip"><small data-shop>${esc(name)}</small><b>${book ? (pk ? 'Nayi booking' : 'New booking') : pk ? 'Naya order' : 'New order'} 1042</b>${rows.map((r) => `<span>${esc(r)}</span>`).join('')}${book ? '' : `<span><b>Total ${cash(sum, pk)}</b></span>`}<span>${pk ? 'Ayesha, 0300 0000000' : 'Dana R., (555) 010-0142'}</span><em>${pk ? 'Abhi aaya' : 'Just now'}</em></div>`;
}
