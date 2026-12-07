import Link from 'next/link';
import { ArrowRight, CaretDown, DownloadSimple } from '@phosphor-icons/react/ssr';
import { JsonLd } from '@/components/json-ld';
import { Card } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type GuideCtaData = {
  ctaTitle?: string | null;
  ctaText?: string | null;
  ctaButtonLabel?: string | null;
  ctaButtonUrl?: string | null;
} | null;

export type GuideFaqItem = { _key: string; question?: string | null; answer?: string | null };

/**
 * Sanity serves any file with `?dl=` as an attachment under its original name,
 * so the button downloads the PDF instead of opening another tab.
 */
export function pdfDownloadHref(url: string): string {
  return `${url}?dl=`;
}

export function PdfDownloadLink({
  url,
  label = 'Télécharger le PDF',
  className,
}: {
  url: string;
  label?: string;
  className?: string;
}) {
  return (
    <a
      href={pdfDownloadHref(url)}
      className={cn(buttonVariants({ variant: 'outline' }), 'print:hidden', className)}
    >
      <DownloadSimple />
      {label}
    </a>
  );
}

/** Stable, readable anchor (`#creer-un-compte-parent`) from a heading. */
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Anchors must be unique on the page, even if two headings are the same. */
export function withAnchors<T extends { title?: string | null }>(
  items: T[],
  reserved: string[] = [],
): Array<T & { id: string }> {
  const used = new Set(reserved);
  return items.map((item, i) => {
    const base = slugify(item.title ?? '') || `section-${i + 1}`;
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    return { ...item, id };
  });
}

/** Accordion + FAQPage structured data built from the same items, so they never drift. */
export function GuideFaq({
  id,
  title,
  items,
}: {
  id?: string;
  title: string;
  items: GuideFaqItem[];
}) {
  const valid = items.filter((f) => f.question && f.answer);
  if (valid.length === 0) return null;

  return (
    <div id={id} className="scroll-mt-28">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: valid.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        }}
      />
      <h2 className="text-2xl font-semibold md:text-3xl">{title}</h2>
      <div className="mt-6 divide-y divide-border rounded-lg border border-border bg-card">
        {valid.map((item) => (
          <details key={item._key} className="group px-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden">
              {item.question}
              <CaretDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
            </summary>
            <p className="pb-5 leading-relaxed whitespace-pre-line text-muted-foreground">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </div>
  );
}

/** Closing call to action, shared by the index and every guide. Hidden when untitled. */
export function GuideCta({ data, className }: { data: GuideCtaData; className?: string }) {
  if (!data?.ctaTitle) return null;
  return (
    <Card className={cn('items-start gap-4 bg-brand-soft/40 p-8 print:hidden', className)}>
      <h2 className="text-xl font-semibold md:text-2xl">{data.ctaTitle}</h2>
      {data.ctaText ? (
        <p className="max-w-2xl leading-relaxed text-muted-foreground">{data.ctaText}</p>
      ) : null}
      {data.ctaButtonLabel && data.ctaButtonUrl ? (
        <Link href={data.ctaButtonUrl} className={buttonVariants({ size: 'lg' })}>
          {data.ctaButtonLabel}
          <ArrowRight />
        </Link>
      ) : null}
    </Card>
  );
}
