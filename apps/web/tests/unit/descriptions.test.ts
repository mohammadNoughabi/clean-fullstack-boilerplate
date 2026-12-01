import { describe, expect, it } from 'vitest';
import { EMPTY_DOC, type TiptapDoc } from '@app/contracts';
import {
  canEditDescription,
  imageDescriptionTarget,
} from '@/features/descriptions/domain/description';
import { renderDescriptionHtml } from '@/features/descriptions/infrastructure/render-html';
import { excerpt } from '@/core/utils/excerpt';
import { imageObjectJsonLd, serializeJsonLd } from '@/core/seo/json-ld';

const author = { id: 'u1', role: 'regular' };
const admin = { id: 'a1', role: 'admin' };
const stranger = { id: 'u2', role: 'regular' };
const existing = { authorId: 'u1' };

describe('canEditDescription', () => {
  it('never allows signed-out visitors', () => {
    expect(canEditDescription(null, null)).toBe(false);
  });

  it('lets any member create the first description', () => {
    expect(canEditDescription(stranger, null)).toBe(true);
  });

  it('limits changes to the author and administrators', () => {
    expect(canEditDescription(author, existing)).toBe(true);
    expect(canEditDescription(admin, existing)).toBe(true);
    expect(canEditDescription(stranger, existing)).toBe(false);
  });
});

describe('renderDescriptionHtml', () => {
  it('renders the document as HTML with its formatting', () => {
    const doc: TiptapDoc = {
      type: 'doc',
      content: [
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Title' }] },
        { type: 'paragraph', content: [{ type: 'text', text: 'Bold', marks: [{ type: 'bold' }] }] },
      ],
    };
    const html = renderDescriptionHtml(doc);
    expect(html).toContain('<h2>Title</h2>');
    expect(html).toContain('<strong>Bold</strong>');
  });

  it('escapes hostile text so it cannot become markup', () => {
    const doc: TiptapDoc = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: '<script>alert(1)</script><img src=x onerror=alert(1)>' },
          ],
        },
      ],
    };
    const html = renderDescriptionHtml(doc);
    expect(html).not.toContain('<script>');
    expect(html).not.toContain('<img');
    expect(html).toContain('&lt;script&gt;');
  });

  it('renders an empty document as one empty paragraph', () => {
    expect(renderDescriptionHtml(EMPTY_DOC)).toBe('<p></p>');
  });
});

describe('image target and helpers', () => {
  it('builds the image target used by the API', () => {
    expect(imageDescriptionTarget('abc')).toEqual({ targetType: 'image', targetId: 'abc' });
  });

  it('cuts excerpts at a word boundary with an ellipsis', () => {
    expect(excerpt('one two three four five six', 15)).toBe('one two three…');
    expect(excerpt('  short   text ', 160)).toBe('short text');
  });

  it('serializes structured data without allowing script breakout', () => {
    const json = serializeJsonLd(
      imageObjectJsonLd({
        name: '</script><script>x</script>',
        contentUrl: 'https://example.com/a.png',
        pageUrl: 'https://example.com/images/1',
        width: 10,
        height: 5,
      }),
    );
    expect(json).not.toContain('</script>');
    expect(JSON.parse(json)).toMatchObject({ '@type': 'ImageObject', width: 10 });
  });
});
