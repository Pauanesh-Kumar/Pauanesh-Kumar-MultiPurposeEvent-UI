export const MEDIA_ACCEPT = '.jpg,.jpeg,.png,.webp,.mp4,.webm,.pdf,.docx';
const MAX_MEDIA_BYTES = 25 * 1024 * 1024;

export function mediaFileError(file: File | null): string {
  if (!file) return '';
  if (file.size === 0 || file.size > MAX_MEDIA_BYTES) return 'फ़ाइल खाली नहीं होनी चाहिए और अधिकतम 25 MB की हो सकती है।';
  if (!/\.(jpe?g|png|webp|mp4|webm|pdf|docx)$/i.test(file.name)) return 'JPG, PNG, WebP, MP4, WebM, PDF या DOCX फ़ाइल चुनें।';
  return '';
}
