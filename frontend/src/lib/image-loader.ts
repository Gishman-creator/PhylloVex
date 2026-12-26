/** Photos and screenshots are prepared in three sizes, so they load quickly without resizing on the server. */
export default function imageLoader({ src, width }: { src: string; width: number }) {
  return `${src}-${width <= 640 ? 640 : width <= 1600 ? 1600 : 2400}.webp`;
}
