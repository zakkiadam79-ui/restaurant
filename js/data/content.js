/* =========================================================================
   THE WOK — single content file
   Every dish, price, cocktail, night, offer, opening hour and seat zone
   lives here. Sections read from it; no layout file needs editing to change
   a price.  Currency: PKR (Rs).
   ========================================================================= */

export const BRAND = {
  name: 'The Wok',
  wordmark: 'THE WOK',
  tagline: 'Chinese Kitchen & Fire Bar',
  line: 'The Wok · Mansehra',
  owner: 'Mahaz Sattar',
  city: 'Mansehra',
  region: 'Khyber Pakhtunkhwa',
  postal: '21300',
  plusCode: '85MH+9WV',
  lat: 34.333480,
  lng: 73.179782,
  coordsDMS: '34°20′00.5″N · 73°10′47.2″E',
  coordsDecimal: '34.333480, 73.179782',
  chars: '镬气',
  charsLabel: 'wok hei',
  address: 'The Wok, 85MH+9WV, Mansehra 21300, Khyber Pakhtunkhwa',
  shortAddress: '85MH+9WV · Mansehra, KPK',
  phone: '+92 997 308 088',
  phoneHref: '+92997308088',
  email: 'book@thewok.example',
  instagram: 'https://instagram.com/',
  mapUrl: 'https://maps.app.goo.gl/kM62UpSf11uWXLHT8',
  mapDirectUrl: 'https://www.google.com/maps?q=34.333480,73.179782',
  mapEmbedUrl: 'https://www.google.com/maps?q=34.333480,73.179782&z=16&output=embed',
  currency: 'Rs',
};

export const OWNER = {
  name: 'Mahaz Sattar',
  firstName: 'Mahaz',
  lastName: 'Sattar',
  initials: 'MS',
  role: 'Founder & Owner',
  eyebrow: 'The host & founder',
  kicker: '“A great table is a promise kept at full flame.”',
  driveFileId: '1EG0NdWra277CqsYr2JCtqk1Y8r-t7LJp',
  driveShareUrl: 'https://drive.google.com/file/d/1EG0NdWra277CqsYr2JCtqk1Y8r-t7LJp/view?usp=sharing',
  photoUrls: [
    'https://lh3.googleusercontent.com/d/1EG0NdWra277CqsYr2JCtqk1Y8r-t7LJp=w1200',
    'https://drive.google.com/thumbnail?id=1EG0NdWra277CqsYr2JCtqk1Y8r-t7LJp&sz=w1200',
    'https://drive.google.com/uc?export=view&id=1EG0NdWra277CqsYr2JCtqk1Y8r-t7LJp',
  ],
  bio: [
    'Founded and led by Mahaz Sattar, The Wok brings theatre-grade Cantonese roast, hand-pleated dim sum, and blistering Sichuan wok hei to the pine-lined hills of Mansehra — pairing bold culinary craft with the unhurried warmth of northern hospitality.',
    'From the first stock simmered at dawn to the final pot of aged oolong poured late into the evening, Mahaz shaped every corner of the house around one conviction: guests should feel remembered, unhurried, and genuinely looked after.',
  ],
  highlights: [
    { label: 'House', value: 'Mansehra, KPK' },
    { label: 'Craft', value: '400° Live Wok' },
    { label: 'Ethos', value: 'Host-led Dining' },
  ],
};

/* Opening hours — 0 = Sunday … 6 = Saturday. `closed: true` disables the day
   in the booking chips and reads as CLOSED in the open-now pill. */
export const HOURS = [
  { day: 0, label: 'Sunday', open: '12:00', close: '23:00' },
  { day: 1, label: 'Monday', closed: true, note: 'Kitchen rests' },
  { day: 2, label: 'Tuesday', open: '12:00', close: '23:30' },
  { day: 3, label: 'Wednesday', open: '12:00', close: '23:30' },
  { day: 4, label: 'Thursday', open: '12:00', close: '23:30' },
  { day: 5, label: 'Friday', open: '12:00', close: '00:30' },
  { day: 6, label: 'Saturday', open: '12:00', close: '00:30' },
];

/* Last seating is 45 minutes before the kitchen closes. */
export const BOOKING = {
  leadMinutes: 45,
  maxGuests: 20,
  slotMinutes: 30,
  firstSlot: '12:00',
  note: 'Tables are held for 20 minutes. Groups of 9+ are confirmed by phone.',
};

export const NAV = [
  { label: 'Home', href: '#home', id: 'home' },
  { label: 'Cocktails', href: '#cocktails', id: 'cocktails' },
  { label: 'Menu', href: '#menu', id: 'menu' },
  { label: 'Kitchen', href: '#kitchen', id: 'kitchen' },
  { label: 'Book', href: '#book', id: 'book' },
];

export const TICKER = [
  'Dim sum brunch · Saturday & Sunday',
  'Sunset tables open from 5:45 pm',
  'Private beach cabanas for celebrations',
  'Tea pairing menu now pouring',
  'Live wok station every evening',
];

/* ---------------------------------------------------------------- dishes */
/* chapter: dim-sum | wok | roast | noodles | bar | sweet
   veg: true  -> green mark, false -> red mark
   spicy: 1..3 chillies
   signature: appears on the rotating hero table (8 of them, in order)      */

export const DISHES = [
  {
    id: 'xlb',
    name: 'Truffle Xiao Long Bao',
    cn: '黑松露小笼包',
    price: 595,
    chapter: 'dim-sum',
    veg: false,
    spicy: 0,
    signature: true,
    tab: 'start',
    image: 'dish-xlb',
    desc: 'Six soup dumplings, eighteen pleats each, a shaving of black truffle.',
    long: 'Pleated by hand every morning, steamed to order in bamboo, and finished with a shaving of black truffle. The broth is pork and ginger, reduced twice.',
    tag: 'Signature',
    badge: 'Most ordered',
  },
  {
    id: 'wontons',
    name: 'Red Oil Wontons',
    cn: '红油抄手',
    price: 475,
    chapter: 'dim-sum',
    veg: false,
    spicy: 2,
    signature: true,
    tab: 'start',
    image: 'dish-wontons',
    desc: 'Silky pork wontons in Sichuan chilli oil and black vinegar, crushed peanuts.',
    long: 'Thin wonton skins, pork and prawn filling, and our house chilli oil made with three kinds of dried chilli and cassia. Finished with black vinegar, crushed peanut and sesame.',
    tag: 'Sichuan',
  },
  {
    id: 'kungpao',
    name: 'Kung Pao Prawns',
    cn: '宫保虾球',
    price: 895,
    chapter: 'wok',
    veg: false,
    spicy: 3,
    signature: true,
    tab: 'wok',
    image: 'dish-kungpao',
    desc: 'Tiger prawns tossed at full flame with dried chillies, cashews and numbing Sichuan pepper.',
    long: 'Tiger prawns seared for ninety seconds at full flame, then tossed with dried Erjingtiao chillies, roasted cashews, spring onion and freshly cracked Sichuan pepper.',
    tag: 'From the wok',
    badge: 'Chef’s pick',
  },
  {
    id: 'greens',
    name: 'Fire-Tossed Greens',
    cn: '镬气小白菜',
    price: 385,
    chapter: 'wok',
    veg: true,
    spicy: 1,
    signature: true,
    tab: 'wok',
    image: 'dish-greens',
    desc: 'Baby pak choi with wok-charred edges, golden garlic and dried chilli.',
    long: 'Baby pak choi from the morning market, tossed hard and fast so the leaves blister and stay sweet. Fried garlic and a spoon of chilli oil finish it.',
    tag: 'Vegetarian',
  },
  {
    id: 'duck',
    name: 'Cantonese Roast Duck',
    cn: '广式烧鸭',
    price: 745,
    chapter: 'roast',
    veg: false,
    spicy: 0,
    signature: true,
    tab: 'roast',
    image: 'dish-duck',
    desc: 'Half a duck, mahogany lacquered skin, plum sauce, cucumber and spring onion.',
    long: 'Air-dried for a day, glazed with maltose and vinegar, roasted until the skin is glass. Carved to order and served with plum sauce and cold cucumber.',
    tag: 'Roast kitchen',
    badge: 'Signature',
  },
  {
    id: 'dandan',
    name: 'Dan Dan Noodles',
    cn: '担担面',
    price: 545,
    chapter: 'noodles',
    veg: false,
    spicy: 2,
    signature: true,
    tab: 'noodles',
    image: 'dish-dandan',
    desc: 'Hand-pulled noodles in red chilli-sesame sauce, crisp chicken, peanuts.',
    long: 'Noodles pulled to order, laid over a chilli-sesame paste, topped with crisp minced chicken, pickled mustard greens and crushed peanut. Mix it all together.',
    tag: 'Noodles',
  },
  {
    id: 'friedrice',
    name: 'Prawn Wok Fried Rice',
    cn: '虾仁炒饭',
    price: 625,
    chapter: 'noodles',
    veg: false,
    spicy: 1,
    signature: true,
    tab: 'noodles',
    image: 'dish-friedrice',
    desc: 'Smoky jasmine rice, egg, pink prawns, a spoon of XO sauce on top.',
    long: 'Day-old jasmine rice, cooked in a blistered wok so every grain catches the flame. Finished with our XO sauce, built on dried scallop and chilli.',
    tag: 'From the wok',
  },
  {
    id: 'mango',
    name: 'Mango Pomelo Sago',
    cn: '杨枝甘露',
    price: 395,
    chapter: 'sweet',
    veg: true,
    spicy: 0,
    signature: true,
    tab: 'sweet',
    image: 'dish-mango',
    desc: 'Alphonso mango cream, sago pearls, pomelo, a small mint leaf.',
    long: 'Alphonso mangoes, cream and coconut, chilled and finished with sago pearls, pomelo and mint. The kitchen has made it every day since we opened.',
    tag: 'Something sweet',
  },

  /* --- set-your-own-table list: more of the menu, with photography ----- */
  {
    id: 'hargow',
    name: 'Crystal Prawn Har Gow',
    cn: '水晶虾饺',
    price: 545,
    chapter: 'dim-sum',
    veg: false,
    spicy: 0,
    tab: 'start',
    image: 'dish-hargow',
    desc: 'Translucent crystal-skin dumplings filled with whole prawn.',
    long: 'Four har gow with a skin thin enough to read the prawn through, steamed and served in a bamboo basket.',
    tag: 'Dim sum',
  },
  {
    id: 'springrolls',
    name: 'Crispy Spring Rolls',
    cn: '脆皮春卷',
    price: 345,
    chapter: 'dim-sum',
    veg: true,
    spicy: 0,
    tab: 'start',
    image: 'dish-springrolls',
    desc: 'Golden rolls of cabbage, carrot and glass noodles with sweet chilli dip.',
    long: 'Rolled each morning, fried to order, served with a sweet chilli dip made in house.',
    tag: 'Vegetarian',
  },
  {
    id: 'char-siu',
    name: 'Honey Char Siu Pork',
    cn: '蜜汁叉烧',
    price: 665,
    chapter: 'roast',
    veg: false,
    spicy: 0,
    tab: 'roast',
    image: 'dish-char-siu',
    desc: 'Caramelised Cantonese pork, charred edges, spring onion.',
    long: 'Pork marinated for two days in honey, fermented bean and rose wine, then roasted over open fire until the edges catch.',
    tag: 'Roast kitchen',
  },
  {
    id: 'saltpepper',
    name: 'Salt & Pepper Squid',
    cn: '椒盐鲜鱿',
    price: 495,
    chapter: 'wok',
    veg: false,
    spicy: 1,
    tab: 'start',
    // no cut-out for this one yet; the source render stands in for now
    image: 'dish-kungpao',
    desc: 'Crisp squid rings, fried garlic, red chilli and spring onion.',
    long: 'Squid dusted with our five-spice salt, flash-fried until the outside shatters, then tossed with fried garlic and fresh chilli.',
    tag: 'Fried to order',
  },
];

export const SIGNATURE = DISHES.filter((d) => d.signature);

export const TABS = [
  { id: 'start', label: 'To start' },
  { id: 'wok', label: 'From the wok' },
  { id: 'roast', label: 'From the roast' },
  { id: 'noodles', label: 'Noodles & rice' },
  { id: 'sweet', label: 'Something sweet' },
];

/* ------------------------------------------------------------- cookbook */
/* The menu book. `photo` is the full-page image on the left-hand page.     */

export const BOOK = [
  {
    id: 'cover',
    label: 'Cover',
    cn: '封面',
    page: '02',
  },
  {
    id: 'dim-sum',
    label: 'Dim Sum',
    cn: '点心',
    kicker: 'chapter one',
    title: 'Dim Sum',
    subtitle: 'Folded by hand every morning, steamed to order',
    photo: 'dim-sum-service',
    page: '03',
    dishes: ['xlb', 'hargow', 'wontons', 'springrolls'],
  },
  {
    id: 'wok',
    label: 'From the Wok',
    cn: '爆炒',
    kicker: 'chapter two',
    title: 'From the Wok',
    subtitle: 'Forty seconds of smoke, that is all it takes',
    photo: 'wok-fire',
    page: '05',
    dishes: ['kungpao', 'greens', 'saltpepper', 'friedrice'],
  },
  {
    id: 'roast',
    label: 'Roast',
    cn: '烧味',
    kicker: 'chapter three',
    title: 'Roast',
    subtitle: 'Air-dried, glazed, roasted over open fire',
    photo: 'roast-duck',
    page: '07',
    dishes: ['duck', 'char-siu'],
  },
  {
    id: 'noodles',
    label: 'Noodles & Rice',
    cn: '面饭',
    kicker: 'chapter four',
    title: 'Noodles & Rice',
    subtitle: 'Pulled to order, one bowl at a time',
    photo: 'hand-pulled-noodles',
    page: '09',
    dishes: ['dandan', 'friedrice'],
  },
  {
    id: 'bar',
    label: 'Bar & Tea',
    cn: '茶酒',
    kicker: 'chapter five',
    title: 'Bar & Tea',
    subtitle: 'Tea poured high, cocktails stirred low',
    photo: 'oolong-tea',
    page: '11',
    drinks: true,
  },
  {
    id: 'tasting',
    label: 'Tasting',
    cn: '品鉴',
    kicker: 'chapter six',
    title: 'Tasting',
    subtitle: 'Eight courses, one long evening, chosen by the kitchen',
    photo: 'dining-room',
    page: '13',
    dishes: ['mango'],
    tasting: {
      price: 6450,
      items: [
        'Chilled cucumber, sesame, chilli crunch',
        'Truffle xiao long bao',
        'Crystal prawn har gow',
        'Kung pao tiger prawns',
        'Cantonese roast duck',
        'Dan dan noodles',
        'Mango pomelo sago',
        'Tea pairing · four pours',
      ],
    },
  },
];

/* ------------------------------------------------------------- cocktails */

export const COCKTAILS = [
  { id: 'neon-sour', name: 'Neon Sour', cn: '霓虹酸', price: 745, image: 'cocktail-neon-sour', base: 'Gin · yuzu · butterfly pea', desc: 'Gin shaken hard with yuzu, butterfly pea and a whisper of Sichuan pepper, served over one clear cube.', alcohol: true },
  { id: 'jasmine-negroni', name: 'Jasmine Negroni', cn: '茉莉内格罗尼', price: 795, image: 'cocktail-jasmine-negroni', base: 'Gin · jasmine tea · bitter orange', desc: 'Our house gin steeped with jasmine tea, stirred with bitter orange and a pinch of smoked salt.', alcohol: true },
  { id: 'oolong-fashioned', name: 'Oolong Fashioned', cn: '乌龙古典', price: 825, image: 'cocktail-oolong-fashioned', base: 'Bourbon · oolong · palm sugar', desc: 'Bourbon, cold-steeped oolong and palm sugar, stirred for three minutes and finished with orange oil.', alcohol: true },
  { id: 'yuzu-sunset', name: 'Yuzu Sunset', cn: '柚子日落', price: 695, image: 'cocktail-yuzu-sunset', base: 'Aperitivo · yuzu · prosecco', desc: 'Aperitivo and yuzu built over crushed ice, topped with prosecco and a dried lime wheel.', alcohol: true },
  { id: 'lychee-spritz', name: 'Lychee Spritz', cn: '荔枝气泡', price: 645, image: 'cocktail-lychee-spritz', base: 'Lychee · vermouth · soda', desc: 'Fresh lychee muddled with vermouth, lengthened with soda and finished with mint.', alcohol: true },
  { id: 'red-room', name: 'Red Room', cn: '红房', price: 725, image: 'cocktail-red-room', base: 'Rum · hibiscus · lime', desc: 'Dark rum, hibiscus and lime, served tall with a burnt cinnamon stick.', alcohol: true },
  { id: 'sichuan-rita', name: 'Sichuan Rita', cn: '川味玛格丽特', price: 775, image: 'cocktail-sichuan-rita', base: 'Tequila · blood orange · chilli salt', desc: 'Blood orange, tequila and a chilli salt rim, with a sprig of fire that you can smell before you drink.', alcohol: true },
  { id: 'garden-tea', name: 'Garden Tea', cn: '花园茶', price: 445, image: 'cocktail-garden-tea', base: 'No alcohol · pomelo · jasmine', desc: 'Cold-brewed jasmine tea, pomelo and sparkling water, poured over a single sphere of ice.', alcohol: false },
];

export const REEL_RIBBON = [
  'Negroni', 'Lychee Spritz', 'Champagne Nights', 'Sunset Sessions', 'Neon Fridays', 'Oolong Old Fashioned',
];

/* --------------------------------------------------------------- kitchen */

export const KITCHEN = {
  eyebrow: 'The kitchen',
  title: ['Clean flavours, fierce fire,', 'honest ingredients'],
  body: 'No clutter, no shortcuts. A seasoned wok, a hot flame, and ingredients that speak for themselves — filmed live on our line.',
  badge: '01  Full flame · live from the line',
};

export const COMBOS = [
  { id: 'party-box', tag: 'Chef’s pick', category: 'Steamer', name: 'Dim Sum Party Box', items: '4 baskets · 2 teas · for 2', price: 1690, was: 2180, rating: 4.9, reviews: '3.8K', photo: 'dim-sum-service', image: 'dish-xlb' },
  { id: 'duck-feast', tag: 'Signature', category: 'Roast', name: 'Roast Duck Feast', items: 'Half duck · fried rice · 2 cocktails', price: 2750, was: 3450, rating: 4.9, reviews: '2.1K', photo: 'roast-duck', image: 'dish-duck' },
  { id: 'wok-spritz', tag: 'Date night', category: 'Wok', name: 'Wok & Spritz for Two', items: '2 wok mains · noodles · 2 spritz', price: 2190, was: 2690, rating: 4.8, reviews: '1.6K', photo: 'wok-fire', image: 'dish-kungpao' },
  { id: 'sunset-table', tag: 'Group', category: 'Sharing', name: 'Sunset Table for Six', items: 'Hotpot · 6 mains · pitcher', price: 6990, was: 8900, rating: 5.0, reviews: '940', photo: 'terrace-sunset', image: 'dish-friedrice' },
];

/* ---------------------------------------------------------------- dining */

export const DINING = {
  eyebrow: 'Food & drinks',
  title: 'Dining at The Wok',
  body: 'A concise kitchen menu: honest plates built around clean ingredients and careful fire.',
  strips: [
    { id: 'duck', label: 'Roast duck', photo: 'roast-duck' },
    { id: 'dim-sum', label: 'Dim Sum', photo: 'dim-sum-service', open: true, kicker: 'The Wok', title: 'Dim Sum', text: 'Folded at the counter from seven in the morning. Six pleats, one truffle shaving, ninety seconds in the bamboo.' },
    { id: 'wok', label: 'Wok station', photo: 'wok-fire', text: 'One burner, one wok, forty seconds. Everything on this menu passes through here.' },
    { id: 'noodles', label: 'Hand-pulled noodles', photo: 'hand-pulled-noodles', text: 'Pulled to order at the counter — eight strands, then sixteen, then thirty-two.' },
    { id: 'oolong', label: 'Oolong service', photo: 'oolong-tea', text: 'Gongfu service, four pours, one tea master. Ask for the 1998 aged oolong.' },
    { id: 'pantry', label: 'Sichuan pantry', photo: 'sichuan-pantry', text: 'Three chillies, two peppers, cassia bark, fermented bean. Our pantry is the whole flavour story.' },
    { id: 'dumplings', label: 'Dumpling bar', photo: 'dumpling-bar', text: 'Eight seats at the marble counter, watching the pleats happen in front of you.' },
    { id: 'bar', label: 'The bar', photo: 'bar-counter', text: 'Eighteen seats, one ice programme, and a cocktail list that changes with the tide.' },
    { id: 'tables', label: 'Long tables', photo: 'dining-room', text: 'Communal tables under the lanterns, built for twelve and a lot of noise.' },
  ],
};

/* ---------------------------------------------------------------- offers */

export const OFFERS = [
  {
    id: 'dim-sum-brunch',
    kicker: 'Hand-folded',
    title: 'Dim Sum',
    title2: 'Brunch Feast',
    when: 'Saturday & Sunday',
    save: 30,
    footA: '2–7',
    footALabel: 'Home delivery',
    footB: 'THE WOK',
    image: 'dish-xlb',
    photo: 'dim-sum-service',
    cta: 'Order now',
    href: '#menu',
  },
  {
    id: 'happy-hour',
    kicker: 'Every evening',
    title: 'Golden',
    title2: 'Hour',
    when: '5:45 – 7:45 pm, bar only',
    save: 40,
    footA: '1+1',
    footALabel: 'On all spritzes',
    footB: 'THE WOK',
    image: 'cocktail-yuzu-sunset',
    photo: 'bar-counter',
    cta: 'Book the bar',
    href: '#book',
  },
  {
    id: 'tasting',
    kicker: 'Eight courses',
    title: 'Chef’s',
    title2: 'Tasting',
    when: 'Tuesday to Sunday, from 7 pm',
    save: 20,
    footA: 'Rs 6,450',
    footALabel: 'Per guest · tea pairing',
    footB: 'THE WOK',
    image: 'dish-duck',
    photo: 'dining-room',
    cta: 'Reserve tasting',
    href: '#book',
  },
];

/* ----------------------------------------------------------------- nights */

export const NIGHTS = [
  { id: 'sunset', day: 'Thu', name: 'Sunset Sessions', category: 'When', value: 'Thursday · 5:45 pm', desc: 'Vinyl on the terrace, spritzes at the rail, and the sun going down behind the sea wall.', photo: 'terrace-sunset' },
  { id: 'neon', day: 'Fri', name: 'Neon Fridays', category: 'When', value: 'Friday · from 9 pm', desc: 'House and disco, low red light, and the late cocktail list poured until half past midnight.', photo: 'bar-counter' },
  { id: 'ladies', day: 'Wed', name: 'Ladies Night', category: 'When', value: 'Wednesday · from 7 pm', desc: 'Three pours for the table, a shorter bar menu, and the good corner seats kept back.', photo: 'cocktail-red-room' },
  { id: 'live', day: 'Sat', name: 'Live Sets', category: 'When', value: 'Saturday · 8 & 10 pm', desc: 'Two sets, one band, no cover. The dining room clears its middle table for the night.', photo: 'dining-room' },
  { id: 'sichuan', day: 'Tue', name: 'Sichuan Rita', category: 'Signature', value: 'All week · the bar', desc: 'Blood orange, chilli salt rim, a sprig of fire. Our most ordered drink four years running.', photo: 'cocktail-sichuan-rita', specialty: true },
  { id: 'room', day: 'Sun', name: 'The Red Room', category: 'When', value: 'Sunday · from 6 pm', desc: 'A private room for eight, one long table, and a menu the kitchen writes that afternoon.', photo: 'cocktail-jasmine-negroni' },
];

/* ---------------------------------------------------------------- booking */

export const ZONES = [
  { id: 'bar', name: 'Bar counter', photo: 'bar-counter', note: 'Eighteen seats, watching the ice' },
  { id: 'terrace', name: 'Terrace', photo: 'terrace-sunset', note: 'Sea wall, sunset at 5:45' },
  { id: 'lounge', name: 'Lounge', photo: 'sichuan-pantry', note: 'Low tables, late drinks' },
  { id: 'sunset', name: 'Sunset deck', photo: 'terrace-sunset', note: 'Best light in the house' },
];

export const BOOKING_COPY = {
  eyebrow: 'Reservations',
  title: 'Book a table.',
  body: 'Pick a day, a time and the seat you like. We confirm by phone within the hour.',
  submit: 'Request my table',
  secondary: 'Book in 3D view',
  ticket: 'Your table',
  stamp: 'Requested',
  success: 'Your table request is in. We will call to confirm.',
};

/* ---------------------------------------------------------------- footer */

export const FAQ = [
  { q: 'Do you take walk-ins?', a: 'Always, at the bar and the terrace. The dining room books out two days ahead on weekends.' },
  { q: 'Is there a dress code?', a: 'No. The terrace is barefoot-friendly; the dining room asks for closed shoes after 8 pm.' },
  { q: 'Can you handle allergies?', a: 'Yes — tell us in the booking notes and the kitchen will rewrite the dish rather than remove it.' },
  { q: 'How do we book the private room?', a: 'Call the restaurant or mention "The Red Room" when you book. It seats eight to twelve.' },
];
