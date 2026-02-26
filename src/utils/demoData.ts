export const demoData = {
  document: 'MASTER_CATALOG.indd',
  exportedAt: new Date().toISOString(),
  paragraphStyles: [
    {
      name: 'Heading 1',
      folder: 'Koppen',
      basedOn: 'None',
      type: 'paragraph',
      props: {
        Font: 'Cormorant Garamond\tBold',
        Size: '32 pt',
        Leading: '38 pt',
        'Space After': '12 pt',
        Alignment: 'Left',
        'Fill Color': 'Black'
      }
    },
    {
      name: 'Heading 2',
      folder: 'Koppen',
      basedOn: 'Heading 1',
      type: 'paragraph',
      props: {
        Font: 'Cormorant Garamond\tSemibold',
        Size: '24 pt',
        Leading: '28 pt',
        'Space After': '8 pt'
      }
    },
    {
      name: 'Heading 3',
      folder: 'Koppen',
      basedOn: 'Heading 2',
      type: 'paragraph',
      props: {
        Font: 'Cormorant Garamond\tRegular',
        Size: '18 pt',
        Leading: '24 pt',
        'Space After': '6 pt'
      }
    },
    {
      name: 'Body Text',
      folder: 'Body',
      basedOn: 'None',
      type: 'paragraph',
      props: {
        Font: 'Minion Pro\tRegular',
        Size: '11 pt',
        Leading: '16 pt',
        'Space After': '6 pt',
        Alignment: 'Left',
        'Fill Color': 'Black',
        Hyphenation: 'true'
      }
    },
    {
      name: 'Body Small',
      folder: 'Body',
      basedOn: 'Body Text',
      type: 'paragraph',
      props: {
        Font: 'Minion Pro\tRegular',
        Size: '10 pt',
        Leading: '14 pt',
        'Space After': '4 pt'
      }
    },
    {
      name: 'Caption',
      folder: 'Body',
      basedOn: 'None',
      type: 'paragraph',
      props: {
        Font: 'DM Mono\tRegular',
        Size: '8 pt',
        Leading: '11 pt',
        'Space After': '3 pt',
        'Fill Color': '#666666'
      }
    },
    {
      name: 'Byline',
      folder: 'Body',
      basedOn: 'Body Text',
      type: 'paragraph',
      props: {
        Font: 'Minion Pro\tItalic',
        Size: '10 pt',
        Leading: '15 pt',
        'Space After': '6 pt'
      }
    },
    {
      name: 'Pullquote',
      folder: 'Highlights',
      basedOn: 'None',
      type: 'paragraph',
      props: {
        Font: 'Cormorant Garamond\tItalic',
        Size: '20 pt',
        Leading: '28 pt',
        'Space Before': '12 pt',
        'Space After': '12 pt',
        'Left Indent': '18 pt',
        'Fill Color': '#c4622d'
      }
    },
    {
      name: 'Sidebar Head',
      folder: 'Highlights',
      basedOn: 'Heading 2',
      type: 'paragraph',
      props: {
        Font: 'Cormorant Garamond\tBold',
        Size: '16 pt',
        Leading: '20 pt',
        'Space After': '6 pt',
        'Fill Color': '#c4622d'
      }
    },
    {
      name: 'Info Box',
      folder: 'Highlights',
      basedOn: 'Body Text',
      type: 'paragraph',
      props: {
        Font: 'Minion Pro\tRegular',
        Size: '10 pt',
        Leading: '14 pt',
        'Space After': '4 pt',
        'Left Indent': '12 pt',
        'Right Indent': '12 pt'
      }
    },
    {
      name: 'Body Text Alt',
      folder: 'Body',
      basedOn: 'None',
      type: 'paragraph',
      props: {
        Font: 'Minion Pro\tRegular',
        Size: '11 pt',
        Leading: '16 pt',
        'Space After': '8 pt',
        Alignment: 'Left',
        'Fill Color': 'Black',
        Hyphenation: 'true'
      }
    },
    {
      name: 'Body Copy',
      folder: 'Body',
      basedOn: 'None',
      type: 'paragraph',
      props: {
        Font: 'Minion Pro\tRegular',
        Size: '11 pt',
        Leading: '16 pt',
        'Space After': '6 pt',
        Alignment: 'Left',
        'Fill Color': 'Black'
      }
    }
  ],
  characterStyles: [
    {
      name: 'Emphasis',
      folder: 'Inline',
      basedOn: 'None',
      type: 'character',
      props: {
        'Font Style': 'Italic'
      }
    },
    {
      name: 'Strong',
      folder: 'Inline',
      basedOn: 'None',
      type: 'character',
      props: {
        'Font Style': 'Bold'
      }
    },
    {
      name: 'Code',
      folder: 'Inline',
      basedOn: 'None',
      type: 'character',
      props: {
        Font: 'DM Mono\tRegular',
        Size: '9 pt',
        'Fill Color': '#c4622d'
      }
    },
    {
      name: 'Link',
      folder: 'Inline',
      basedOn: 'None',
      type: 'character',
      props: {
        'Font Style': 'Regular',
        Underline: 'true',
        'Fill Color': '#0066cc'
      }
    },
    {
      name: 'Highlight',
      folder: 'Inline',
      basedOn: 'None',
      type: 'character',
      props: {
        'Fill Color': '#c4622d'
      }
    },
    {
      name: 'Emphasis Alt',
      folder: 'Inline',
      basedOn: 'None',
      type: 'character',
      props: {
        'Font Style': 'Italic'
      }
    },
    {
      name: 'Strong Alt',
      folder: 'Inline',
      basedOn: 'None',
      type: 'character',
      props: {
        'Font Style': 'Bold'
      }
    }
  ]
}
