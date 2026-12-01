import StarterKit from '@tiptap/starter-kit';

/**
 * Editor extensions. The same list drives the interactive editor and the server-side renderer, so what members
 * see while editing is exactly what visitors receive. Node and mark names must match the contract schema.
 */
export const descriptionExtensions = [
  StarterKit.configure({
    heading: { levels: [1, 2, 3] },
    link: {
      openOnClick: false,
      autolink: false,
      HTMLAttributes: { rel: 'noopener noreferrer nofollow' },
    },
  }),
];
