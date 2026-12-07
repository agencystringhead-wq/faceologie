/**
 * Treatments and oncology pages used by the nav, mega-menus, footer and home grid.
 * One-liners come from the live home page "Our Treatments" list; nothing new is claimed.
 */
export interface NavTreatment {
  slug: string;
  title: string;
  href: string;
  blurb: string;
  image: string; // wp upload key, resolved with wpImage()
  imageAlt: string;
  /** No page exists yet (audit TODO #3): the card links to the booking block instead. */
  noPage?: boolean;
}

export const treatments: NavTreatment[] = [
  {
    slug: 'botox-dysport',
    title: 'Botox and Dysport',
    href: '/botox-dysport/',
    blurb: 'To soften frown lines, forehead lines and crow’s feet.',
    image: '2022/04/Botox-Dysport.jpg',
    imageAlt: 'Black and white portrait of a woman with long wavy hair',
  },
  {
    slug: 'juvederm',
    title: 'Juvéderm',
    href: '/juvederm/',
    blurb: 'For fuller lips, softer smile lines and restored volume.',
    image: '2022/05/Juvederm-Treatment-Dallas-Faceologie-Medical-Spa.jpg',
    imageAlt: 'Black and white portrait of a smiling woman leaning on a doorframe',
  },
  {
    slug: 'prp-microneedling',
    title: 'PRP microneedling',
    href: '/prp-microneedling/',
    blurb: 'SkinPen for acne scars, fine lines, texture and large pores.',
    image: '2022/04/PRP-Microneedling.jpg',
    imageAlt: 'Black and white portrait of a woman with her hair pinned up',
  },
  {
    slug: 'dermaplaning',
    title: 'Dermaplaning',
    href: '/dermaplaning/',
    blurb: 'For smoother, brighter skin.',
    image: '2022/05/PRP-Microneedling-Cosmetic-Treatment-Quick-Results-Dallas-Faceologie.jpg',
    imageAlt: 'Black and white portrait of a smiling woman touching her hair',
  },
  {
    slug: 'lymphatic-drainage',
    title: 'Facial lymphatic drainage',
    href: '#contact-us',
    blurb: 'New service. An excellent post facelift treatment.',
    image: '2022/05/contact.jpg',
    imageAlt: 'Black and white portrait of a smiling woman with her hand on her shoulder',
    noPage: true,
  },
  {
    slug: 'skin-care',
    title: 'Medical-grade skin care',
    href: '/products/',
    blurb: 'Including ZO Skin Health, chosen to suit your skin.',
    image: '2022/05/ZO-Skin-Health-Cosmetic-Dallas-Faceologie.jpg',
    imageAlt: 'ZO Skin Health serum bottles in front of a glass sphere',
  },
];

export const oncologyPages = [
  {
    title: 'Oncology care',
    href: '/oncology/',
    blurb: 'Beauty and wellness during and after cancer treatment.',
    image: '2024/12/oncology.jpg',
  },
  {
    title: 'Makeup and skincare post chemotherapy',
    href: '/oncology/makeup-and-skincare-post-chemotherapy/',
    blurb: 'Oncology-safe products for sensitive skin.',
    image: '2024/11/Makeup-and-Skincare-Treatments-for-Cancer-and-Chemo-Local-Patients-Dallas-Faceologie.jpg',
  },
  {
    title: 'Redness, rashes and breakouts',
    href: '/oncology/redness-rashes-and-breakouts/',
    blurb: 'Expert makeup to balance and conceal.',
    image: '2024/12/Redness-Rashes-Breakouts-Quick-Coverage-for-Cancer-Patients-Faceologie-Dallas.webp',
  },
  {
    title: 'Wigs after chemotherapy',
    href: '/oncology/wigs-after-chemotherapy/',
    blurb: 'Great Texas wig resources.',
    image: '2024/12/Wig-Boost-Confidence-Dallas-Faceologie.webp',
  },
  {
    title: '1 on 1 makeup consultations',
    href: '/oncology/1-on-1-makeup-consultations/',
    blurb: 'Personalized brow and lash lessons.',
    image: '2024/12/1-on-1-Makeup-Consultations-at-Faceologie-For-Cancer-Patients-Dallas.webp',
  },
  {
    title: 'Life coaching and resources',
    href: '/oncology/life-coaching-and-resources/',
    blurb: 'Connect with therapy and resources in Texas.',
    image: '2024/12/Life-Coaching-Referrals-for-Cancer-Patients-in-Dallas-Faceologie.webp',
  },
];

export const practiceLinks = [
  { label: 'Team', href: '/team/' },
  { label: 'Blog', href: '/blog/' },
  { label: 'Products', href: '/products/' },
  { label: 'Testimonials', href: '/testimonial/' },
  { label: 'New Patient', href: '/new-patient/' },
  { label: 'Contact', href: '/contact-us/' },
];
