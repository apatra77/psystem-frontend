/**
 * Content for the signed-in customer landing page.
 *
 * Lives in mocks/ alongside landingData.js because it is still static copy —
 * swap each export for the matching service call (catalog, offers, rails)
 * without touching a single component.
 */

/** Top banner on the customer home page (store open). */
export const STORE_STATUS_BANNER_OPEN =
  'We’re open — order your medicines online and get them delivered to your doorstep.'

/** Shown when profile `isStoreOpen` is N — orders still allowed. */
export const STORE_STATUS_BANNER_CLOSED =
  'Store is closed right now — you can still place orders online, but delivery may be delayed until we reopen.'

export const HOME_NAV = [
  { label: 'Medicines', slug: 'medicines' },
  { label: 'Lab Tests', slug: 'lab-tests' },
  { label: 'Doctor Consultation', to: 'consultation' },
  { label: 'Devices', slug: 'devices' },
]

export const HERO = {
  kicker: 'LICENSED ONLINE PHARMACY',
  titleLead: 'Genuine medicines,',
  titleRest: 'delivered to',
  titleAccent: 'your doorstep.',
  subtitle: 'Every order verified by a registered pharmacist.',
  trust: ['100% GENUINE', 'RX VERIFIED', 'LIVE TRACKING', '7-DAY RETURNS'],
  ctaOpen: 'Order medicines',
}

export const HERO_STORE_CLOSED = {
  titleLead: 'Order medicines now.',
  titleAccent: "We'll deliver when we reopen.",
  cta: 'Order for later',
}

export const AISLES = [
  {
    slug: 'medicines',
    name: 'Medicines',
    accent: '#40deaa',
    subs: ['Fever & pain relief', 'Antibiotics', 'Cold & cough', 'Digestive health', 'Cardiac care'],
  },
  {
    slug: 'vitamins',
    name: 'Vitamins',
    accent: '#ffd58f',
    subs: ['Multivitamins', 'Vitamin D & calcium', 'Omega & fish oil', 'Immunity boosters', 'Protein & fitness'],
  },
  {
    slug: 'diabetes',
    name: 'Diabetes care',
    accent: '#6fc2ff',
    subs: ['Glucometers & strips', 'Insulin & needles', 'Sugar substitutes', 'Diabetic nutrition', 'Foot care'],
  },
  {
    slug: 'baby',
    name: 'Mother & baby',
    accent: '#b287ff',
    subs: ['Diapers & wipes', 'Baby food & formula', 'Maternity care', 'Baby skin care', 'Feeding essentials'],
  },
  {
    slug: 'personal',
    name: 'Personal care',
    accent: '#40deaa',
    subs: ['Oral care', 'Bath & body', 'Feminine hygiene', "Men's grooming", 'Elderly care'],
  },
  {
    slug: 'devices',
    name: 'Devices',
    accent: '#6fc2ff',
    subs: ['BP monitors', 'Thermometers', 'Nebulizers', 'Oximeters', 'Supports & braces'],
  },
  {
    slug: 'ayurveda',
    name: 'Ayurveda',
    accent: '#ffd58f',
    subs: ['Chyawanprash & immunity', 'Digestion & liver', 'Joint & pain relief', 'Hair & skin herbs', 'Sleep & stress'],
  },
  {
    slug: 'skin',
    name: 'Skin & hair',
    accent: '#b287ff',
    subs: ['Face care', 'Hair care', 'Sunscreen', 'Acne & scars', 'Dermatologist picks'],
  },
]

export const SERVICES = [
  // {
  //   id: 'consult',
  //   kicker: 'CONSULT',
  //   title: 'A doctor on screen in 10 minutes',
  //   desc: '22 specialities · prescriptions flow straight to your cart',
  //   cta: 'FROM ₹199',
  //   accent: '#9cc4ff',
  //   bg: 'linear-gradient(172deg,rgba(90,162,255,.13),rgba(90,162,255,.04))',
  //   border: 'rgba(90,162,255,.3)',
  // },
  // {
  //   id: 'lab',
  //   kicker: 'DIAGNOSTICS',
  //   title: 'Full body checkup at home, ₹999',
  //   desc: '89 tests · NABL labs · reports within 24 hours',
  //   cta: 'BOOK A TEST',
  //   accent: '#ffd58f',
  //   bg: 'linear-gradient(172deg,rgba(255,181,71,.15),rgba(255,181,71,.04))',
  //   border: 'rgba(255,181,71,.32)',
  // },
  // {
  //   id: 'refill',
  //   kicker: 'AUTO-REFILL',
  //   title: 'Never run out of what matters',
  //   desc: 'Scheduled refills, gentle reminders, 5% off every cycle',
  //   cta: 'SET UP',
  //   accent: '#d4bcff',
  //   bg: 'linear-gradient(172deg,rgba(178,135,255,.14),rgba(178,135,255,.04))',
  //   border: 'rgba(178,135,255,.32)',
  // },
]

export const TRUST_BADGES = [
  { label: 'UPI', strong: false },
  { label: 'COD', strong: false },
  { label: '256-bit SSL', strong: true },
  { label: 'NABL Labs', strong: true },
  { label: 'Licensed Pharmacy', strong: true },
]

/**
 * Footer navigation. `to` is a route key resolved in HomeFooter against PATHS,
 * so every link lands on a real page instead of a dead anchor.
 */
export const FOOTER_COLUMNS = [
  {
    title: 'SHOP',
    links: [
      { label: 'All products', to: 'search' },
      { label: 'Categories', to: 'categories' },
      { label: 'Offers & coupons', to: 'offers' },
      { label: 'Upload prescription', to: 'prescription' },
    ],
  },
  {
    title: 'SERVICES',
    links: [
      { label: 'Doctor consultation', to: 'consultation' },
      { label: 'Custom order', to: 'customOrder' },
      { label: 'Order tracking', to: 'orders' },
      { label: 'Notifications', to: 'notifications' },
    ],
  },
  {
    title: 'COMPANY',
    links: [
      { label: 'About us', to: 'about' },
      { label: 'Contact us', to: 'contact' },
      { label: 'Privacy policy', to: 'privacy' },
      { label: 'Terms & conditions', to: 'terms' },
    ],
  },
  {
    title: 'SUPPORT',
    links: [
      { label: 'Help centre', to: 'support' },
      { label: 'Raise a complaint', to: 'complaints' },
      { label: 'My orders', to: 'orders' },
    ],
  },
]

export const FOOTER_LEGAL =
  'Licensed online pharmacy · Drug licence KA-B01-123456 · FSSAI 11223344556677. All medicines dispensed against valid prescriptions, verified by registered pharmacists.'
