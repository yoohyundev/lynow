/** The mark: a soft blue disc holding a plump open white ring (G) around one yellow point (now). */
export default function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg className="logo" width={size} height={size} viewBox="0 0 512 512" aria-hidden="true">
      <defs>
        <linearGradient id="logo-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7c8af8" />
          <stop offset="1" stopColor="#4050dc" />
        </linearGradient>
      </defs>
      <circle cx="256" cy="256" r="256" fill="url(#logo-bg)" />
      <g transform="translate(256 256) scale(0.74) translate(-256 -256)">
        <path d="M352.4 141.1A150 150 0 1 0 406 256" fill="none" stroke="#fff" strokeWidth="64" strokeLinecap="round" />
        <circle cx="256" cy="256" r="60" fill="#fdd72b" />
      </g>
    </svg>
  );
}
