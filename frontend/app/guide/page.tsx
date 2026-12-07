import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, BookOpenText } from '@phosphor-icons/react/ssr';
import { buildMetadata } from '@/lib/seo';
import {
  GuideCta,
  GuideFaq,
  PdfDownloadLink,
  type GuideCtaData,
  type GuideFaqItem,
} from '@/components/guide';
import { PageHeader } from '@/components/page-header';
import { cardClass, cardHoverClass } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { sanityFetch } from '@/lib/sanity/live';
import { guidePageQuery } from '@/lib/sanity/queries';

const PATH = '/guide';
const FALLBACK_TITLE = "Guides d'utilisation";

type GuideCard = {
  _id: string;
  audience?: string | null;
  title?: string | null;
  slug: string;
  description?: string | null;
  pdfUrl?: string | null;
  sectionCount?: number | null;
};

type GuideIndexData = {
  page:
    | (NonNullable<GuideCtaData> & {
        eyebrow?: string | null;
        title?: string | null;
        description?: string | null;
        readLabel?: string | null;
        faqTitle?: string | null;
        faqItems?: GuideFaqItem[] | null;
      })
    | null;
  guides: GuideCard[];
};

async function fetchGuideIndex(): Promise<GuideIndexData> {
  const { data } = await sanityFetch({ query: guidePageQuery });
  return { page: data?.page ?? null, guides: data?.guides ?? [] };
}

export async function generateMetadata(): Promise<Metadata> {
  const { page } = await fetchGuideIndex();
  return buildMetadata({
    title: page?.title ?? FALLBACK_TITLE,
    description: page?.description ?? undefined,
    path: PATH,
  });
}

/** Index des guides — Studio → Guides. */
export default async function GuideIndexPage() {
  const { page, guides } = await fetchGuideIndex();
  if (!page && guides.length === 0) notFound();

  const title = page?.title || FALLBACK_TITLE;
  const readLabel = page?.readLabel || 'Lire le guide';

  return (
    <>
      <PageHeader
        eyebrow={page?.eyebrow ?? undefined}
        title={title}
        description={page?.description ?? undefined}
        crumbs={[{ href: PATH, label: title }]}
      />

      <section className="bg-background">
        <div className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-20">
          {guides.length > 0 && (
            <ul className="grid gap-6 md:grid-cols-2">
              {guides.map((guide) => (
                <li key={guide._id} className={cn(cardClass, cardHoverClass, 'p-8')}>
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-lg bg-brand-soft text-brand-deep">
                      <BookOpenText className="size-5" />
                    </span>
                    {guide.audience ? (
                      <span className="text-sm font-medium text-brand-deep">{guide.audience}</span>
                    ) : null}
                  </div>
                  <h2 className="mt-5 text-2xl font-semibold">
                    <Link href={`${PATH}/${guide.slug}`} className="hover:text-brand-deep">
                      {guide.title}
                    </Link>
                  </h2>
                  {guide.description ? (
                    <p className="mt-3 leading-relaxed text-muted-foreground">{guide.description}</p>
                  ) : null}
                  {guide.sectionCount ? (
                    <p className="mt-3 text-sm text-muted-foreground">
                      {guide.sectionCount} étape{guide.sectionCount > 1 ? 's' : ''}
                    </p>
                  ) : null}
                  <div className="mt-auto flex flex-wrap gap-3 pt-8">
                    <Link href={`${PATH}/${guide.slug}`} className={buttonVariants()}>
                      {readLabel}
                      <ArrowRight />
                    </Link>
                    {guide.pdfUrl ? <PdfDownloadLink url={guide.pdfUrl} label="PDF" /> : null}
                  </div>
                </li>
              ))}
            </ul>
          )}

          {page?.faqItems?.length ? (
            <div className="mx-auto mt-20 max-w-3xl">
              <GuideFaq title={page.faqTitle || 'Questions fréquentes'} items={page.faqItems} />
            </div>
          ) : null}

          <GuideCta data={page} className="mx-auto mt-16 max-w-3xl" />
        </div>
      </section>
    </>
  );
}
