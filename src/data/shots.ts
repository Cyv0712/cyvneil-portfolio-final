/** Smaller copies of each screenshot are in sized/, named by width: 320 for thumbnails, 800 and 1200 for the page. */
const files = import.meta.glob<string>("../assets/project-previews/**/*.{webp,svg}", {
  eager: true,
  query: "?no-inline",
  import: "default",
});
const url = (path: string): string | undefined => files[`../assets/project-previews/${path}`];

export interface Shot {
  src: string;
  /** Lets the browser pick the smallest copy that still looks sharp */
  srcSet?: string;
  thumb: string;
}

/** A screenshot by file name. `width` is the full-size file's own, for the ones that have smaller copies. */
export function shot(file: string, width?: number): Shot {
  const src = url(file)!;
  if (!width) return { src, thumb: src };
  const sized = (w: number) => url(`sized/${file.replace(".webp", "")}-${w}.webp`);
  const copies = [800, 1200].filter(sized).map((w) => `${sized(w)} ${w}w`);
  return { src, srcSet: [...copies, `${src} ${width}w`].join(", "), thumb: sized(320) ?? src };
}
