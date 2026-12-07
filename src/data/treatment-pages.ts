/**
 * Maps each treatment page's live copy onto the template slots. Every slot references the page's own
 * question headings (verbatim), so nothing is rewritten. Questions not used in a slot go to the FAQ accordion.
 */
export interface TreatmentPageConfig {
  id: string; // content id in src/content/pages
  slug: string; // matches src/data/treatments.ts (card + view-transition name)
  heroImage: string;
  sideImage?: string; // image beside "What it is"
  whatIs: string;
  /** "What it treats": a body heading with a list under it, or an FAQ question whose answer contains the list */
  treats: { from: 'body' | 'faq'; heading: string; title: string };
  howItWorks: string;
  expect: { before: string; during: string; after: string };
}

export const treatmentPages: Record<string, TreatmentPageConfig> = {
  'botox-dysport': {
    id: 'botox-dysport',
    slug: 'botox-dysport',
    heroImage: '2022/04/Botox-Dysport.jpg',
    whatIs: 'What are Botox® and Dysport®?',
    treats: {
      from: 'body',
      heading: '5 BENEFITS OF BOTOX & DYSPORT:',
      title: '5 benefits of Botox and Dysport',
    },
    howItWorks: 'How do they improve your appearance?',
    expect: {
      before: 'Am I a suitable candidate?',
      during: 'How easy is the procedure?',
      after: 'How quickly do results show up?',
    },
  },
  juvederm: {
    id: 'juvederm',
    slug: 'juvederm',
    heroImage: '2022/05/Juvederm-Treatment-Dallas-Faceologie-Medical-Spa.jpg',
    sideImage: '2022/05/How-quickly-do-results-show-up-juvederm.jpg',
    whatIs: 'What is Juvéderm®?',
    treats: {
      from: 'faq',
      heading: 'What are the cosmetic benefits?',
      title: 'What are the cosmetic benefits?',
    },
    howItWorks: 'How does Juvéderm® improve appearance?',
    expect: {
      before: 'Am I a suitable candidate?',
      during: 'How easy (duration, aftercare) is the procedure?',
      after: 'How quickly do results show up?',
    },
  },
  'prp-microneedling': {
    id: 'prp-microneedling',
    slug: 'prp-microneedling',
    heroImage: '2022/04/PRP-Microneedling.jpg',
    sideImage: '2022/05/PRP-Microneedling-Appearance-Cosmetic-Treatment-Dallas-Faceologie-1.jpg',
    whatIs: 'What is PRP Microneedling?',
    treats: {
      from: 'body',
      heading: '5 BENEFITS OF PRP Microneedling:',
      title: '5 benefits of PRP microneedling',
    },
    howItWorks: 'How does it improve the appearance?',
    expect: {
      before: 'How can I know if this is right for me?',
      during: 'How long does the procedure take?',
      after: 'Is there any special aftercare needed?',
    },
  },
  dermaplaning: {
    id: 'dermaplaning',
    slug: 'dermaplaning',
    heroImage: '2022/05/PRP-Microneedling-Cosmetic-Treatment-Quick-Results-Dallas-Faceologie.jpg',
    whatIs: 'What is dermaplaning?',
    treats: {
      from: 'faq',
      heading: 'What are the benefits of dermaplaning?',
      title: 'What are the benefits of dermaplaning?',
    },
    howItWorks: 'How does dermaplaning help the skin?',
    expect: {
      before: 'Am I a suitable candidate?',
      during: 'How long does the procedure take?',
      after: 'When will I see changes?',
    },
  },
};
