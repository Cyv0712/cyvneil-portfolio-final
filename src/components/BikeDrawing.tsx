/** A simple drawn motorcycle, used wherever a real bike photo would be misleading. */
export default function BikeDrawing({ color, ...props }: { color: string } & React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 320 180" fill="none" aria-hidden="true" {...props}>
      <g stroke={color} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="72" cy="124" r="36" />
        <circle cx="248" cy="124" r="36" />
        <path d="M72 124 L122 92 L176 130 L128 134 Z" />
        <path d="M248 124 L212 50 L190 44" />
        <path d="M60 72 L112 80" />
      </g>
      <path d="M112 80 C126 52 176 46 212 58 L200 92 L132 96 Z" fill={color} />
      <circle cx="72" cy="124" r="8" fill={color} />
      <circle cx="248" cy="124" r="8" fill={color} />
    </svg>
  );
}
