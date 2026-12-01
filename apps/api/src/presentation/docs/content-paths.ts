/**
 * OpenAPI entries for the image and description endpoints. Merged into the main document in openapi.ts.
 */
const error = {
  description: 'Error',
  content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
} as const;
const cookieAuth = [{ cookieAuth: [] }] as const;
const csrf = [{ cookieAuth: [], CsrfToken: [] }] as const;
const target = [
  {
    name: 'targetType',
    in: 'path',
    required: true,
    schema: { type: 'string', pattern: '^[a-z][a-z0-9-]{1,39}$' },
  },
  { name: 'targetId', in: 'path', required: true, schema: { type: 'string', maxLength: 64 } },
] as const;
const imageId = [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }] as const;

export const contentPaths = {
  '/api/images': {
    get: {
      tags: ['Images'],
      summary: 'List images (your own; admins see all)',
      security: cookieAuth,
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
        {
          name: 'limit',
          in: 'query',
          schema: { type: 'integer', minimum: 1, maximum: 100, default: 10 },
        },
      ],
      responses: { 200: { description: 'Paginated images' }, 401: error },
    },
    post: {
      tags: ['Images'],
      summary: 'Upload an image (PNG, JPEG, WebP or GIF, 5 MB max)',
      description:
        'The real format and dimensions are read from the file bytes; the declared type must match.',
      security: csrf,
      requestBody: {
        required: true,
        content: {
          'multipart/form-data': {
            schema: {
              type: 'object',
              required: ['file'],
              properties: {
                file: { type: 'string', format: 'binary' },
                alt: { type: 'string', maxLength: 200 },
                caption: { type: 'string', maxLength: 500 },
              },
            },
          },
        },
      },
      responses: { 201: { description: 'Stored' }, 400: error, 401: error, 403: error },
    },
  },
  '/api/images/{id}': {
    get: {
      tags: ['Images'],
      summary: 'Image metadata (public)',
      parameters: imageId,
      responses: { 200: { description: 'Image' }, 404: error },
    },
    patch: {
      tags: ['Images'],
      summary: 'Change alt text or caption (owner or admin)',
      security: csrf,
      parameters: imageId,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                alt: { type: 'string', maxLength: 200 },
                caption: { type: 'string', maxLength: 500, nullable: true },
              },
            },
          },
        },
      },
      responses: { 200: { description: 'Updated' }, 400: error, 403: error, 404: error },
    },
    delete: {
      tags: ['Images'],
      summary: 'Delete an image and its file (owner or admin)',
      security: csrf,
      parameters: imageId,
      responses: { 200: { description: 'Deleted' }, 403: error, 404: error },
    },
  },
  '/api/images/{id}/file': {
    get: {
      tags: ['Images'],
      summary: 'Image bytes (public, cacheable)',
      parameters: imageId,
      responses: { 200: { description: 'Image file' }, 404: error },
    },
  },
  '/api/descriptions/{targetType}/{targetId}': {
    get: {
      tags: ['Descriptions'],
      summary: 'Rich-text description of any resource (public)',
      parameters: [...target],
      responses: {
        200: { description: 'Description with Tiptap JSON and plain text' },
        404: error,
      },
    },
    put: {
      tags: ['Descriptions'],
      summary: 'Create or replace a description (author or admin may replace)',
      description:
        'The document must use only the allowed Tiptap nodes and marks. Links may use http, https, mailto or relative paths.',
      security: csrf,
      parameters: [...target],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['doc'],
              properties: { doc: { type: 'object', description: 'Tiptap JSON document' } },
            },
          },
        },
      },
      responses: { 200: { description: 'Saved' }, 400: error, 403: error },
    },
    delete: {
      tags: ['Descriptions'],
      summary: 'Delete a description (author or admin)',
      security: csrf,
      parameters: [...target],
      responses: { 200: { description: 'Deleted' }, 403: error, 404: error },
    },
  },
} as const;
