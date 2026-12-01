'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { validateImageFile } from '../../domain/image';
import { useUploadImage } from '../hooks';
import { Alert } from '@/shared/components/ui/alert';
import { Button } from '@/shared/components/ui/button';
import { Card, CardBody, CardHeader } from '@/shared/components/ui/card';
import { Input } from '@/shared/components/ui/input';
import { errorMessage } from '@/core/http/error-message';
import { IMAGE_MIME_TYPES } from '@app/contracts';

export function ImageUploader() {
  const upload = useUploadImage();
  const [file, setFile] = useState<File | null>(null);
  const [alt, setAlt] = useState('');
  const [caption, setCaption] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  // Derived from the file; released when the file changes or the component unmounts.
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file) {
      setProblem('Choose an image to upload.');
      return;
    }
    const issue = validateImageFile(file);
    if (issue) {
      setProblem(issue);
      return;
    }
    setProblem(null);
    setDone(false);
    upload.mutate(
      { file, alt, caption },
      {
        onSuccess: () => {
          setDone(true);
          setFile(null);
          setAlt('');
          setCaption('');
        },
        onError: (error) => setProblem(errorMessage(error)),
      },
    );
  };

  return (
    <Card>
      <CardHeader>
        <h2 className="text-2xl">Upload an image</h2>
      </CardHeader>
      <CardBody>
        <form onSubmit={onSubmit} noValidate className="grid gap-6 md:grid-cols-[1fr_1fr]">
          <div className="flex flex-col gap-4">
            <label htmlFor="image-file" className="text-sm font-bold uppercase tracking-wide">
              Image file
            </label>
            <input
              id="image-file"
              type="file"
              accept={IMAGE_MIME_TYPES.join(',')}
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              className="border-brutal bg-white p-3 file:mr-4 file:border-2 file:border-black file:bg-primary file:px-3 file:py-2 file:font-bold"
            />
            <p className="text-sm text-text-muted">PNG, JPEG, WebP or GIF, up to 5 MB.</p>
            {preview && (
              // eslint-disable-next-line @next/next/no-img-element -- local blob URL: next/image cannot optimize it
              <img
                src={preview}
                alt=""
                className="max-h-64 w-full border-brutal object-contain bg-white"
              />
            )}
          </div>

          <div className="flex flex-col gap-5">
            <Input
              label="Alt text"
              value={alt}
              onChange={(event) => setAlt(event.target.value)}
              hint="Describes the image for people who cannot see it."
              maxLength={200}
            />
            <Input
              label="Caption"
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              maxLength={500}
            />
            {problem && <Alert variant="danger">{problem}</Alert>}
            {done && <Alert variant="success">Image uploaded.</Alert>}
            <Button type="submit" loading={upload.isPending}>
              Upload image
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}
