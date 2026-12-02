/** The mark: a blue disc holding an open white ring (G) around one yellow point (now). */
export default function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg className="logo" width={size} height={size} viewBox="0 0 512 512" aria-hidden="true">
      <circle cx="256" cy="256" r="256" fill="#4c5ce6" />
      <g transform="translate(256 256) scale(0.74) translate(-256 -256)">
        <path d="M352.4 141.1A150 150 0 1 0 406 256" fill="none" stroke="#fff" strokeWidth="50" strokeLinecap="round" />
        <circle cx="256" cy="256" r="56" fill="#fdd72b" />
      </g>
    </svg>
  );
}
