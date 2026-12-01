import 'server-only';
import { renderToHTMLString } from '@tiptap/static-renderer/pm/html-string';
import type { TiptapDoc } from '@app/contracts';
import { descriptionExtensions } from '../domain/extensions';

/**
 * Renders a stored description to HTML on the server, without a DOM and without client JavaScript.
 * The input has already passed the API's schema, and the renderer escapes all text, so the output is safe to embed.
 */
export function renderDescriptionHtml(doc: TiptapDoc): string {
  return renderToHTMLString({ extensions: descriptionExtensions, content: doc });
}
