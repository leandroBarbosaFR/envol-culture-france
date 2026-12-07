import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from '@phosphor-icons/react/ssr';
import { buildMetadata } from '@/lib/seo';
import { GuideCta, PdfDownloadLink, withAnchors, type GuideCtaData } from '@/components/guide';
import { PageHeader } from '@/components/page-header';
import { PrintButton } from '@/components/print-button';
import { RichContent, type RichBlock } from '@/components/rich-content';
import { client } from '@/lib/sanity/client';
import { sanityFetch } from '@/lib/sanity/live';
import { guideBySlugQuery, guideSlugsQuery } from '@/lib/sanity/queries';

type Params = { slug: string };

type GuideSection = { _key: string; title?: string | null; body?: RichBlock[] | null };

type GuideDetailData = {
  guide: {
    audience?: string | null;
    title?: string | null;
    slug: string;
    description?: string | null;
    pdf?: { url: string; originalFilename?: string | null; size?: number | null } | null;
    sections?: GuideSection[] | null;
  } | null;
  page: (NonNullable<GuideCtaData> & { title?: string | null }) | null;
  otherGuides?: Array<{ audience?: string | null; title?: string | null; slug: string }> | null;
};

async function fetchGuide(slug: string): Promise<GuideDetailData> {
  const { data } = await sanityFetch({ query: guideBySlugQuery, params: { slug } });
  return data ?? { guide: null, page: null, otherGuides: [] };
}

function formatSize(bytes?: number | null): string | null {
  if (!bytes) return null;
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} Ko`
    : `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} Mo`;
}

export async function generateStaticParams(): Promise<Params[]> {
  const guides = await client.withConfig({ useCdn: false }).fetch(guideSlugsQuery);
  return guides.map(({ slug }: { slug: string }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { guide } = await fetchGuide(slug);
  if (!guide) return {};
  return buildMetadata({
    title: guide.title ?? 'Guide',
    description: guide.description ?? undefined,
    path: `/guide/${slug}`,
  });
}

/** Un guide d'utilisation — Studio → Guides → Guides. */
export default async function GuideDetailPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const { guide, page, otherGuides } = await fetchGuide(slug);
  if (!guide) notFound();

  const title = guide.title || 'Guide';
  const indexTitle = page?.title || "Guides d'utilisation";
  const sections = withAnchors((guide.sections ?? []).filter((s) => s.title));
  const pdfSize = formatSize(guide.pdf?.size);

  return (
    <>
      <PageHeader
        eyebrow={guide.audience ?? undefined}
        title={title}
        description={guide.description ?? undefined}
        crumbs={[
          { href: '/guide', label: indexTitle },
          { href: `/guide/${slug}`, label: title },
        ]}
      />

      <section className="bg-background">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 md:grid-cols-12 md:px-6 md:py-20 print:block print:max-w-none print:px-0 print:py-4">
          <aside className="md:col-span-4 lg:col-span-3 print:hidden">
            <div className="md:sticky md:top-28">
              {sections.length > 1 && (
                <nav aria-label="Sommaire du guide">
                  <p className="text-sm font-semibold">Sommaire</p>
                  <ol className="mt-4 space-y-1 border-l border-border">
                    {sections.map((s) => (
                      <li key={s.id}>
                        <a
                          href={`#${s.id}`}
                          className="-ml-px block border-l border-transparent py-1.5 pl-4 text-sm text-muted-foreground transition-colors hover:border-brand-deep hover:text-foreground"
                        >
                          {s.title}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}

              <div className="mt-8 flex flex-col items-start gap-3">
                {guide.pdf?.url ? (
                  <div>
                    <PdfDownloadLink url={guide.pdf.url} />
                    {pdfSize ? (
                      <p className="mt-1.5 text-xs text-muted-foreground">PDF · {pdfSize}</p>
                    ) : null}
                  </div>
                ) : null}
                <PrintButton label="Imprimer" />
              </div>
            </div>
          </aside>

          <div className="min-w-0 md:col-span-8 lg:col-span-9">
            {sections.map((section) => (
              <article
                key={section._key}
                id={section.id}
                className="scroll-mt-28 border-b border-border pb-12 last:border-0 [&:not(:first-child)]:pt-12 print:break-inside-avoid-page"
              >
                <h2 className="text-2xl font-semibold md:text-3xl">{section.title}</h2>
                {section.body?.length ? (
                  <div className="mt-6">
                    <RichContent value={section.body} />
                  </div>
                ) : null}
              </article>
            ))}

            <GuideCta data={page} className="mt-12" />

            <nav
              aria-label="Autres guides"
              className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-8 print:hidden"
            >
              <Link
                href="/guide"
                className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="size-4" />
                Tous les guides
              </Link>
              {otherGuides?.map((other) => (
                <Link
                  key={other.slug}
                  href={`/guide/${other.slug}`}
                  className="inline-flex items-center gap-2 text-sm font-medium text-brand-deep hover:text-foreground"
                >
                  {other.title}
                  {other.audience ? (
                    <span className="text-muted-foreground">· {other.audience}</span>
                  ) : null}
                  <ArrowRight className="size-4" />
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </section>
    </>
  );
}
