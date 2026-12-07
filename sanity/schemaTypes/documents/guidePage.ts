// sanity/schemaTypes/documents/guidePage.ts
// Page unique « Guide de l'adhérent » (/guide) : en-tête, sections de contenu
// (avec sommaire généré sur le site), questions fréquentes et appel à l'action.
import {defineType, defineField, defineArrayMember} from 'sanity'

export const guidePage = defineType({
  name: 'guidePage',
  title: "Guide de l'adhérent",
  type: 'document',
  groups: [
    {name: 'intro', title: 'En-tête', default: true},
    {name: 'sections', title: 'Sections'},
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
      description: 'Ex: "Adhérents"',
    }),
    defineField({
      name: 'title',
      title: 'Titre',
      type: 'string',
      group: 'intro',
      description: 'Ex: "Le guide de l\'adhérent". Sert aussi de titre SEO.',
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

    // ── Sections ─────────────────────────────────────────────────────────────
    defineField({
      name: 'sections',
      title: 'Sections du guide',
      type: 'array',
      group: 'sections',
      description:
        'Une section par thème (inscription, première séance, règlement…). ' +
        'Le sommaire en haut de la page est généré à partir des titres.',
      of: [
        defineArrayMember({
          name: 'guideSection',
          title: 'Section',
          type: 'object',
          fields: [
            defineField({
              name: 'title',
              title: 'Titre de la section',
              type: 'string',
              validation: (R) => R.required(),
            }),
            defineField({
              name: 'body',
              title: 'Contenu',
              type: 'array',
              of: [
                defineArrayMember({
                  type: 'block',
                  styles: [
                    {title: 'Normal', value: 'normal'},
                    {title: 'Sous-titre', value: 'h3'},
                  ],
                  lists: [
                    {title: 'Liste à puces', value: 'bullet'},
                    {title: 'Liste numérotée', value: 'number'},
                  ],
                  marks: {
                    decorators: [
                      {title: 'Gras', value: 'strong'},
                      {title: 'Italique', value: 'em'},
                    ],
                    annotations: [
                      defineArrayMember({
                        name: 'link',
                        title: 'Lien',
                        type: 'object',
                        fields: [
                          defineField({
                            name: 'href',
                            title: 'URL',
                            type: 'url',
                            description: 'Lien interne (ex: /tarifs) ou externe (https://…).',
                            validation: (R) =>
                              R.uri({
                                scheme: ['http', 'https', 'mailto', 'tel'],
                                allowRelative: true,
                              }),
                          }),
                        ],
                      }),
                    ],
                  },
                }),
              ],
            }),
          ],
          preview: {
            select: {title: 'title'},
            prepare: ({title}: {title?: string}) => ({title: title || 'Section sans titre'}),
          },
        }),
      ],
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
      description: 'Ex: "Une question qui n\'est pas dans le guide ?" Laisser vide pour masquer le bloc.',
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
    prepare: () => ({title: "Guide de l'adhérent"}),
  },
})
