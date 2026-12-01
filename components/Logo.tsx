/** The mark: an open ring (G) around a single point (now). Follows the text colour. */
export default function Logo({ size = 22 }: { size?: number }) {
  return (
    <svg className="logo" width={size} height={size} viewBox="84 84 344 344" aria-hidden="true">
      <path d="M352.4 141.1A150 150 0 1 0 406 256" fill="none" stroke="currentColor" strokeWidth="44" />
      <circle cx="256" cy="256" r="52" fill="currentColor" />
    </svg>
  );
}
