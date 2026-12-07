/**
 * Topic filters for the blog index. The live WordPress categories ("Blogs", "Uncategorized") don't describe
 * anything, so posts are grouped by subject here. Editorial grouping only; no copy changes.
 */
export const TOPICS = ['Botox', 'Fillers and lips', 'About Faceologie', 'News', 'Specials'] as const;
export type Topic = (typeof TOPICS)[number];

export const postTopic: Record<string, Topic> = {
  'botox-in-dallas-what-to-expect-how-it-works-and-real-results': 'Botox',
  'dallas-botox-experts-botox-cost-surgeons-faqs-reviews-before-and-after-photos': 'Botox',
  'how-to-get-more-out-of-your-botox-treatments': 'Botox',
  'botox-questions-to-ask-your-plastic-surgeon': 'Botox',
  'complete-guide-to-lip-augmentation-and-enhancement-faq': 'Fillers and lips',
  'faceologie-art-and-science-of-beauty': 'About Faceologie',
  'choosing-a-great-dallas-medical-spa': 'About Faceologie',
  'lisa-bauer-rma-featured-in-national-cosmetic-surgery-article': 'News',
  'congratulations-on-your-2022-best-doctors-or-pediatric-specialist-win': 'News',
  'summer-specials': 'Specials',
  'love-yourself-this-valentines-day': 'Specials',
};
