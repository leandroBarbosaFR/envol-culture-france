import { groq } from 'next-sanity';

// ── Site Header ──────────────────────────────────────────────────────────────
export const siteHeaderQuery = groq`
  *[_type == "siteHeader"][0] {
    siteName,
    navLinks,
    primaryButtonLabel,
    primaryButtonUrl,
    secondaryButtonLabel,
    secondaryButtonUrl,
  }
`;

// ── Site Footer ──────────────────────────────────────────────────────────────
export const siteFooterQuery = groq`
  *[_type == "siteFooter"][0] {
    siteName,
    tagline,
    navColumnTitle,
    navLinks,
    memberColumnTitle,
    memberLinks,
    contactColumnTitle,
    copyright,
    legalLabel,
    legalUrl,
    privacyLabel,
    privacyUrl,
  }
`;

// ── Galerie — index des albums ──────────────────────────────────────────────
export const galeriePageQuery = groq`
  *[_type == "galeriePage"][0] {
    eyebrow,
    title,
    description,
    "albums": *[_type == "galleryAlbum" && defined(slug.current)]
      | order(coalesce(date, _createdAt) desc) {
        _id,
        title,
        "slug": slug.current,
        date,
        description,
        "photoCount": count(images),
        "cover": coalesce(coverImage, images[0]) { asset->{ url } },
        "coverAlt": coalesce(images[0].alt, title)
      }
  }
`;

// ── Album par slug ──────────────────────────────────────────────────────────
export const galleryAlbumBySlugQuery = groq`
  *[_type == "galleryAlbum" && slug.current == $slug][0] {
    title,
    "slug": slug.current,
    date,
    description,
    images[] {
      _key,
      alt,
      caption,
      asset->{ url }
    },
    "otherAlbums": *[_type == "galleryAlbum" && defined(slug.current) && slug.current != $slug]
      | order(coalesce(date, _createdAt) desc) [0...3] {
        _id,
        title,
        "slug": slug.current,
        date,
        "photoCount": count(images),
        "cover": coalesce(coverImage, images[0]) { asset->{ url } }
      }
  }
`;

// ── Tous les slugs d'albums (generateStaticParams) ──────────────────────────
export const galleryAlbumSlugsQuery = groq`
  *[_type == "galleryAlbum" && defined(slug.current)] { "slug": slug.current }
`;

// ── Coordonnées (source unique : pied de page, contact, accueil) ─────────────
export const siteContactQuery = groq`
  *[_type == "siteContact"][0] {
    organisationName,
    contactName,
    phone,
    email,
    addressLine1,
    addressLine2,
    postalCode,
    city,
    openingHours
  }
`;

// ── Pages légales (id fixe : mentionsLegales | politiqueConfidentialite) ──────
export const legalPageQuery = groq`
  *[_type == "legalPage" && _id == $id][0] {
    title,
    lastUpdated,
    showContact,
    body
  }
`;

// ── Bandeau cookies ──────────────────────────────────────────────────────────
export const cookieBannerQuery = groq`
  *[_type == "cookieBanner"][0] {
    title,
    message,
    necessaryDescription,
    analyticsEnabled,
    analyticsDescription,
    acknowledgeLabel,
    acceptLabel,
    refuseLabel,
    customizeLabel,
    saveLabel,
    policyLinkLabel,
    manageLabel
  }
`;

// ── Bandeau d'annonce ────────────────────────────────────────────────────────
export const announcementBannerQuery = groq`
  *[_type == "announcementBanner"][0] {
    active,
    text,
    startDate,
    endDate
  }
`;

// ── SEO Global ───────────────────────────────────────────────────────────────
export const seoGlobalQuery = groq`
  *[_type == "pageSeo" && _id == "seoGlobal"][0] {
    metaTitle,
    metaDescription,
    "shareImage": shareImage.asset->url,
  }
`;

// ── Sitemap ─────────────────────────────────────────────────────────────────
// `images` feeds Google's image sitemap extension: the photos are served
// through Next's optimiser, so the crawlable CDN URL is the only reliable
// address Google Images can index them by.
export const sitemapQuery = groq`
  {
    "activities": *[_type == "activity" && defined(slug.current)] {
      "slug": slug.current,
      _updatedAt,
      "images": [image.asset->url]
    },
    "news": *[_type == "newsPost" && defined(slug.current)] {
      "slug": slug.current,
      _updatedAt,
      "images": [image.asset->url]
    },
    "albums": *[_type == "galleryAlbum" && defined(slug.current)] {
      "slug": slug.current,
      _updatedAt,
      "images": images[defined(asset)].asset->url
    },
    "galleryUpdatedAt": *[_type == "galleryAlbum"] | order(_updatedAt desc) [0]._updatedAt,
    "guides": *[_type == "guide" && defined(slug.current)] {
      "slug": slug.current,
      _updatedAt
    },
    "guideIndexUpdatedAt": *[_type in ["guidePage", "guide"]] | order(_updatedAt desc) [0]._updatedAt
  }
`;

// ── Home Page ────────────────────────────────────────────────────────────────
export const homePageQuery = groq`
  {
    "hero": *[_type == "heroSection"][0] {
      titleLine1,
      titleLine2,
      subtitle,
      primaryButtonLabel,
      primaryButtonUrl,
      secondaryButtonLabel,
      secondaryButtonUrl,
      slides[] {
        alt,
        caption,
        image { asset->{ url } }
      }
    },
    "about": *[_type == "homeAboutSection"][0] {
      eyebrow,
      title,
      paragraph1,
      paragraph2,
      values[] { title, body }
    },
    "activitiesIntro": *[_type == "homeActivitiesSection"][0] {
      eyebrow,
      title,
      linkLabel,
    },
    "newsIntro": *[_type == "homeNewsSection"][0] {
      eyebrow,
      title,
      linkLabel,
    },
    "galleryIntro": *[_type == "homeGallerySection"][0] {
      eyebrow,
      title,
      linkLabel,
    },
    "galleryAlbums": *[_type == "galleryAlbum" && defined(slug.current)]
      | order(coalesce(date, _createdAt) desc) [0...4] {
        "slug": slug.current,
        title,
        images[0...4] {
          _key,
          alt,
          caption,
          asset->{ url }
        }
      },
    "recentNews": *[_type == "newsPost"] | order(date desc) [0...3] {
      title,
      "slug": slug.current,
      date,
      category,
      excerpt,
      image { asset->{ url } }
    },
    "recentActivities": *[_type == "activity"] | order(_createdAt asc) {
      name,
      "slug": slug.current,
      tagline,
      description,
      image { asset->{ url } }
    }
  }
`;

// ── About Page ───────────────────────────────────────────────────────────────
export const aboutPageQuery = groq`
  {
    "intro": *[_type == "aboutPageIntro"][0] {
      eyebrow,
      title,
      description,
      missionImage { asset->{ url } },
      missionTitle,
      missionParagraph1,
      missionParagraph2,
    },
    "stats": *[_type == "aboutPageStats"][0].stats[] { value, label },
    "values": *[_type == "aboutPageValues"][0] {
      valuesTitle,
      values[] { title, body }
    }
  }
`;

// ── Activities Page ──────────────────────────────────────────────────────────
export const activitiesPageQuery = groq`
  *[_type == "activitiesPage"][0] {
    eyebrow,
    title,
    description,
    "activities": *[_type == "activity"] | order(_createdAt asc) {
      name,
      "slug": slug.current,
      tagline,
      description,
      image { asset->{ url } }
    }
  }
`;

// ── Activity by Slug ─────────────────────────────────────────────────────────
export const activityBySlugQuery = groq`
  *[_type == "activity" && slug.current == $slug][0] {
    name,
    "slug": slug.current,
    tagline,
    description,
    image { asset->{ url } },
    body,
    highlightsTitle,
    highlights,
    scheduleItems[] {
      activity,
      day,
      time,
      duration,
      place,
      teacher
    },
    tarifItems[] {
      activity,
      weekly,
      price,
      age
    }
  }
`;

// ── All Activity Slugs (for generateStaticParams) ────────────────────────────
export const activitySlugsQuery = groq`
  *[_type == "activity"] { "slug": slug.current }
`;

// ── Actualités Page ──────────────────────────────────────────────────────────
export const actualitesPageQuery = groq`
  *[_type == "actualitesPage"][0] {
    eyebrow,
    title,
    description,
    "posts": *[_type == "newsPost"] | order(date desc) {
      title,
      "slug": slug.current,
      date,
      category,
      excerpt,
      image { asset->{ url } }
    }
  }
`;

// ── News Post by Slug ────────────────────────────────────────────────────────
export const newsPostBySlugQuery = groq`
  *[_type == "newsPost" && slug.current == $slug][0] {
    title,
    "slug": slug.current,
    date,
    category,
    excerpt,
    body,
    image { asset->{ url } },
    "otherPosts": *[_type == "newsPost" && slug.current != $slug] | order(date desc) [0...2] {
      title,
      "slug": slug.current,
      date,
      image { asset->{ url } }
    }
  }
`;

// ── All News Slugs (for generateStaticParams) ────────────────────────────────
export const newsSlugsQuery = groq`
  *[_type == "newsPost"] { "slug": slug.current }
`;

// ── Contact Page ─────────────────────────────────────────────────────────────
export const contactPageQuery = groq`
  {
    "info": *[_type == "contactPageInfo"][0] {
      eyebrow,
      title,
      description,
      coordinatesTitle
    },
    "contact": *[_type == "siteContact"][0] {
      organisationName,
      contactName,
      phone,
      email,
      addressLine1,
      addressLine2,
      postalCode,
      city,
      openingHours
    },
    "form": *[_type == "contactPageForm"][0] {
      formTitle,
      formSubtitle
    }
  }
`;

// ── Tarifs & Horaires Page (single page, two tabs) ───────────────────────────
export const tarifsHorairesPageQuery = groq`
  *[_type == "tarifsHorairesPage"][0] {
    season,
    tarifsTabLabel,
    tarifsEyebrow,
    tarifsTitle,
    tarifsDescription,
    tarifsContent,
    horairesTabLabel,
    horairesEyebrow,
    horairesTitle,
    horairesDescription,
    horairesContent
  }
`;

// ── Guides — index (/guide) ─────────────────────────────────────────────────
// Ordering shared by the index, the sitemap and the "other guides" links.
const GUIDE_ORDER = 'order(coalesce(order, 999) asc, title asc)';

const guideCtaProjection = `
  ctaTitle,
  ctaText,
  ctaButtonLabel,
  ctaButtonUrl
`;

export const guidePageQuery = groq`
  {
    "page": *[_type == "guidePage"][0] {
      eyebrow,
      title,
      description,
      readLabel,
      faqTitle,
      faqItems[] {
        _key,
        question,
        answer
      },
      ${guideCtaProjection}
    },
    "guides": *[_type == "guide" && defined(slug.current)] | ${GUIDE_ORDER} {
      _id,
      audience,
      title,
      "slug": slug.current,
      description,
      "pdfUrl": pdf.asset->url,
      "sectionCount": count(sections)
    }
  }
`;

// ── Guide par slug (/guide/[slug]) ──────────────────────────────────────────
export const guideBySlugQuery = groq`
  {
    "guide": *[_type == "guide" && slug.current == $slug][0] {
      audience,
      title,
      "slug": slug.current,
      description,
      "pdf": pdf.asset-> { url, originalFilename, size },
      sections[] {
        _key,
        title,
        body
      }
    },
    "page": *[_type == "guidePage"][0] {
      title,
      ${guideCtaProjection}
    },
    "otherGuides": *[_type == "guide" && defined(slug.current) && slug.current != $slug]
      | ${GUIDE_ORDER} {
        audience,
        title,
        "slug": slug.current
      }
  }
`;

// ── Tous les slugs de guides (generateStaticParams) ─────────────────────────
export const guideSlugsQuery = groq`
  *[_type == "guide" && defined(slug.current)] { "slug": slug.current }
`;

// ── Horaires Page ────────────────────────────────────────────────────────────
export const horairesPageQuery = groq`
  *[_type == "activity"] | order(_createdAt asc) {
    name,
    "slug": slug.current,
    scheduleItems[] {
      activity,
      day,
      time,
      duration,
      place,
      teacher
    }
  }
`;

// ── Tarifs Page ───────────────────────────────────────────────────────────────
export const tarifsPageQuery = groq`
  *[_type == "activity"] | order(_createdAt asc) {
    name,
    "slug": slug.current,
    tarifItems[] {
      activity,
      weekly,
      price,
      age
    }
  }
`;
