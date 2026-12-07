import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, CaretDown } from '@phosphor-icons/react/ssr';
import { buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/json-ld';
import { PageHeader } from '@/components/page-header';
import { PrintButton } from '@/components/print-button';
import { RichContent, type RichBlock } from '@/components/rich-content';
import { Card } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';
import { sanityFetch } from '@/lib/sanity/live';
import { guidePageQuery } from '@/lib/sanity/queries';

const PATH = '/guide';
const FALLBACK_TITLE = "Guide de l'adhérent";
const FAQ_ID = 'questions-frequentes';

type GuideSection = { _key: string; title?: string | null; body?: RichBlock[] | null };
type GuideFaqItem = { _key: string; question?: string | null; answer?: string | null };

type GuidePageDoc = {
  eyebrow?: string | null;
  title?: string | null;
  description?: string | null;
  sections?: GuideSection[] | null;
  faqTitle?: string | null;
  faqItems?: GuideFaqItem[] | null;
  ctaTitle?: string | null;
  ctaText?: string | null;
  ctaButtonLabel?: string | null;
  ctaButtonUrl?: string | null;
} | null;

async function fetchGuide(): Promise<GuidePageDoc> {
  const { data } = await sanityFetch({ query: guidePageQuery });
  return data;
}

/** Stable, readable anchor (`#premiere-seance`) from a section title. */
function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Anchors must be unique on the page, even if two sections share a title. */
function withAnchors(sections: GuideSection[]) {
  const used = new Set<string>([FAQ_ID]);
  return sections.map((section, i) => {
    const base = slugify(section.title ?? '') || `section-${i + 1}`;
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    return { ...section, id };
  });
}

export async function generateMetadata(): Promise<Metadata> {
  const doc = await fetchGuide();
  return buildMetadata({
    title: doc?.title ?? FALLBACK_TITLE,
    description: doc?.description ?? undefined,
    path: PATH,
  });
}

/** Guide de l'adhérent — contenu édité dans le Studio → Guide de l'adhérent. */
export default async function GuidePage() {
  const doc = await fetchGuide();
  if (!doc) notFound();

  const title = doc.title || FALLBACK_TITLE;
  const sections = withAnchors((doc.sections ?? []).filter((s) => s.title));
  const faqItems = (doc.faqItems ?? []).filter((f) => f.question && f.answer);
  const faqTitle = doc.faqTitle || 'Questions fréquentes';

  const toc = [
    ...sections.map((s) => ({ id: s.id, label: s.title as string })),
    ...(faqItems.length > 0 ? [{ id: FAQ_ID, label: faqTitle }] : []),
  ];

  // Same questions as the visible accordion, so the rich result never drifts from the page.
  const faqJsonLd =
    faqItems.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqItems.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        }
      : null;

  return (
    <>
      {faqJsonLd ? <JsonLd data={faqJsonLd} /> : null}

      <PageHeader
        eyebrow={doc.eyebrow ?? undefined}
        title={title}
        description={doc.description ?? undefined}
        crumbs={[{ href: PATH, label: title }]}
      />

      <section className="bg-background">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 md:grid-cols-12 md:px-6 md:py-20 print:block print:max-w-none print:px-0 print:py-4">
          {toc.length > 1 && (
            <aside className="md:col-span-4 lg:col-span-3 print:hidden">
              <nav aria-label="Sommaire du guide" className="md:sticky md:top-28">
                <p className="text-sm font-semibold">Sommaire</p>
                <ol className="mt-4 space-y-1 border-l border-border">
                  {toc.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className="-ml-px block border-l border-transparent py-1.5 pl-4 text-sm text-muted-foreground transition-colors hover:border-brand-deep hover:text-foreground"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ol>
                <div className="mt-8">
                  <PrintButton label="Imprimer le guide" />
                </div>
              </nav>
            </aside>
          )}

          <div className={toc.length > 1 ? 'min-w-0 md:col-span-8 lg:col-span-9' : 'min-w-0 md:col-span-12'}>
            {sections.map((section) => (
              <article
                key={section._key}
                id={section.id}
                className="scroll-mt-28 border-b border-border pb-12 [&:not(:first-child)]:pt-12 last:border-0 print:break-inside-avoid-page"
              >
                <h2 className="text-2xl font-semibold md:text-3xl">{section.title}</h2>
                {section.body?.length ? (
                  <div className="mt-6">
                    <RichContent value={section.body} />
                  </div>
                ) : null}
              </article>
            ))}

            {faqItems.length > 0 && (
              <div id={FAQ_ID} className={`scroll-mt-28 ${sections.length > 0 ? 'mt-8 pt-12' : ''}`}>
                <h2 className="text-2xl font-semibold md:text-3xl">{faqTitle}</h2>
                <div className="mt-6 divide-y divide-border rounded-lg border border-border bg-card">
                  {faqItems.map((item) => (
                    <details key={item._key} className="group px-5">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden">
                        {item.question}
                        <CaretDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 print:hidden" />
                      </summary>
                      <p className="pb-5 leading-relaxed whitespace-pre-line text-muted-foreground">
                        {item.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </div>
            )}

            {doc.ctaTitle && (
              <Card className="mt-16 items-start gap-4 bg-brand-soft/40 p-8 print:hidden">
                <h2 className="text-xl font-semibold md:text-2xl">{doc.ctaTitle}</h2>
                {doc.ctaText ? (
                  <p className="max-w-2xl leading-relaxed text-muted-foreground">{doc.ctaText}</p>
                ) : null}
                {doc.ctaButtonLabel && doc.ctaButtonUrl ? (
                  <Link href={doc.ctaButtonUrl} className={buttonVariants({ size: 'lg' })}>
                    {doc.ctaButtonLabel}
                    <ArrowRight />
                  </Link>
                ) : null}
              </Card>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
