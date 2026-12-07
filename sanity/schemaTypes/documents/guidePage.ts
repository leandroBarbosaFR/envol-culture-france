// sanity/schemaTypes/documents/guidePage.ts
// Page d'index /guide : en-tête, liste des guides (documents `guide`),
// questions fréquentes et appel à l'action.
import {defineType, defineField, defineArrayMember} from 'sanity'

export const guidePage = defineType({
  name: 'guidePage',
  title: 'Page des guides',
  type: 'document',
  groups: [
    {name: 'intro', title: 'En-tête', default: true},
    {name: 'faq', title: 'Questions fréquentes'},
    {name: 'cta', title: 'Appel à l’action'},
  ],
  fields: [
    // ── En-tête ──────────────────────────────────────────────────────────────
    defineField({
      name: 'eyebrow',
      title: 'Surtitre',
      type: 'string',
      group: 'intro',
      description: 'Ex: "Aide"',
    }),
    defineField({
      name: 'title',
      title: 'Titre',
      type: 'string',
      group: 'intro',
      description: 'Ex: "Guides d\'utilisation". Sert aussi de titre SEO.',
      validation: (R) => R.required(),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 3,
      group: 'intro',
      description: 'Affichée sous le titre et utilisée comme description SEO.',
      validation: (R) => R.max(200).warning('Au-delà de ~160 caractères, Google tronque la description.'),
    }),
    defineField({
      name: 'readLabel',
      title: 'Libellé du bouton « Lire »',
      type: 'string',
      group: 'intro',
      initialValue: 'Lire le guide',
    }),

    // ── Questions fréquentes ────────────────────────────────────────────────
    defineField({
      name: 'faqTitle',
      title: 'Titre de la section',
      type: 'string',
      group: 'faq',
      initialValue: 'Questions fréquentes',
    }),
    defineField({
      name: 'faqItems',
      title: 'Questions',
      type: 'array',
      group: 'faq',
      description: 'Affichées en accordéon et transmises à Google (données structurées FAQ).',
      of: [
        defineArrayMember({
          name: 'guideFaqItem',
          title: 'Question',
          type: 'object',
          fields: [
            defineField({
              name: 'question',
              title: 'Question',
              type: 'string',
              validation: (R) => R.required(),
            }),
            defineField({
              name: 'answer',
              title: 'Réponse',
              type: 'text',
              rows: 4,
              validation: (R) => R.required(),
            }),
          ],
          preview: {
            select: {title: 'question', subtitle: 'answer'},
          },
        }),
      ],
    }),

    // ── Appel à l'action ─────────────────────────────────────────────────────
    defineField({
      name: 'ctaTitle',
      title: 'Titre',
      type: 'string',
      group: 'cta',
      description:
        'Affiché en bas de l’index et de chaque guide. Ex: "Besoin d\'aide ?" Laisser vide pour masquer le bloc.',
    }),
    defineField({
      name: 'ctaText',
      title: 'Texte',
      type: 'text',
      rows: 2,
      group: 'cta',
    }),
    defineField({
      name: 'ctaButtonLabel',
      title: 'Bouton — Libellé',
      type: 'string',
      group: 'cta',
      initialValue: 'Nous contacter',
    }),
    defineField({
      name: 'ctaButtonUrl',
      title: 'Bouton — URL',
      type: 'string',
      group: 'cta',
      initialValue: '/contact',
    }),
  ],
  preview: {
    prepare: () => ({title: 'Page des guides'}),
  },
})
