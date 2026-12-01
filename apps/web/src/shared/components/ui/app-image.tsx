import Image, { type ImageProps } from 'next/image';

export interface AppImageProps extends Omit<ImageProps, 'src' | 'alt'> {
  src: string;
  /** Required. Describes the image's content; decorative images pass an empty string explicitly. */
  alt: string;
}

/**
 * next/image with project defaults. Uploaded images are served from the API's same-origin path; they are already
 * stored at the size they are shown, so they bypass the optimizer (avoids a second copy of every upload).
 */
export function AppImage({ src, alt, ...props }: AppImageProps) {
  const uploaded = src.startsWith('/api/');
  return <Image src={src} alt={alt} unoptimized={uploaded} {...props} />;
}
