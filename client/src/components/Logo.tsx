/** MatMind mark: a mat circle with a lime joint dot (own design). */
export function Logo({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <circle cx="16" cy="16" r="15" fill="#5B7CFA" stroke="#16132B" strokeWidth="2" />
      <circle cx="16" cy="16" r="10.5" fill="#FF8A3D" />
      <circle cx="16" cy="16" r="8" fill="#16132B" />
      <path d="M11 21 L15 13 L20 18" stroke="#D6F55B" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="15" cy="13" r="2.2" fill="#D6F55B" />
    </svg>
  );
}
