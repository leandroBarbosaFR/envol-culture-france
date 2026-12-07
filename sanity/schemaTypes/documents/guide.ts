// sanity/schemaTypes/documents/guide.ts
// Un guide d'utilisation de la plateforme (parents, professeurs…) : une page
// /guide/<slug> avec sommaire, contenu et PDF téléchargeable.
import {defineType, defineField, defineArrayMember} from 'sanity'

export const guide = defineType({
  name: 'guide',
  title: 'Guide',
  type: 'document',
  fields: [
    defineField({
      name: 'audience',
      title: 'Public',
      type: 'string',
      description: 'Affiché en surtitre et sur la carte. Ex: "Parents", "Professeurs".',
      validation: (R) => R.required(),
    }),
    defineField({
      name: 'title',
      title: 'Titre',
      type: 'string',
      description: 'Ex: "Guide parents". Sert aussi de titre SEO.',
      validation: (R) => R.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Adresse (slug)',
      type: 'slug',
      description: 'Partie finale de l’URL : /guide/<slug>. Ex: "parents".',
      options: {source: 'audience', maxLength: 60},
      validation: (R) => R.required(),
    }),
    defineField({
      name: 'order',
      title: 'Ordre d’affichage',
      type: 'number',
      description: 'Les guides sont triés du plus petit au plus grand.',
      initialValue: 10,
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 3,
      description: 'Résumé affiché sur la carte et sous le titre. Sert aussi de description SEO.',
      validation: (R) => R.max(200).warning('Au-delà de ~160 caractères, Google tronque la description.'),
    }),
    defineField({
      name: 'pdf',
      title: 'Version PDF',
      type: 'file',
      description: 'Optionnel. Affiche un bouton « Télécharger le PDF ».',
      options: {accept: 'application/pdf'},
    }),
    defineField({
      name: 'sections',
      title: 'Sections',
      type: 'array',
      description: 'Une section par étape. Le sommaire de la page est généré à partir des titres.',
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
  ],
  orderings: [{title: 'Ordre d’affichage', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]}],
  preview: {
    select: {title: 'title', subtitle: 'audience'},
  },
})
