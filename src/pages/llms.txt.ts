/** /llms.txt : plain-language summary of the practice for AI assistants (llmstxt.org format). Facts from site.json. */
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import site from '@/data/site.json';
import { treatments, oncologyPages } from '@/data/treatments';

export const GET: APIRoute = async () => {
  const posts = (await getCollection('blog')).sort((a, b) =>
    (b.data.published ?? '').localeCompare(a.data.published ?? ''),
  );
  const u = (p: string) => `https://faceologie.com${p}`;
  const body = `# Faceologie

> Faceologie is a medical spa and skin spa in Dallas, Texas, supported by two board-certified plastic surgeons, Dr. Fadi Constantine and Dr. Jeff Krueger. Treatments are carried out by clinical injector and skin care specialist Lisa Bauer, RMA, who has more than 31 years of experience working with dermatologists and plastic surgeons. Faceologie also offers oncology beauty and wellness care for patients during and after cancer treatment.

- Address: ${site.address.street}, ${site.address.city}, ${site.address.region} ${site.address.postalCode}
- Phone: ${site.phone.display}
- Email: ${site.email}
- Hours: ${site.hours.display}; Saturday and Sunday closed
- Booking: call, or use the form at ${u('/contact-us/')}
- New patients having neurotoxin or dermal filler treatments meet with one of the plastic surgeons first, following Texas Medical Board guidelines.
- Sister practice: ${site.sisterPractice.name}, ${site.sisterPractice.url}

## Treatments

${treatments
  .filter((t) => !t.noPage)
  .map((t) => `- [${t.title}](${u(t.href)}): ${t.blurb}`)
  .join('\n')}
- Facial lymphatic drainage massage (new service; call to book)

## Oncology beauty and wellness care

${oncologyPages.map((o) => `- [${o.title}](${u(o.href)}): ${o.blurb}`).join('\n')}

## Team

- [Dr. Fadi Constantine](${u('/team/dr-fadi-constantine/')}): board-certified plastic surgeon
- [Dr. Jeff Krueger](${u('/team/dr-jeff-krueger/')}): board-certified plastic surgeon
- [Lisa Bauer, RMA](${u('/team/#lisa-bauer')}): clinical injector and skin care specialist

## Blog

${posts.map((p) => `- [${p.data.h1}](${u(p.data.path)})`).join('\n')}

## Optional

- [Patient testimonials](${u('/testimonial/')})
- [Medical-grade skin care products](${u('/products/')})
- [Privacy policy](${u('/privacy-policy/')})

Content on this site is informational and not medical advice.
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
