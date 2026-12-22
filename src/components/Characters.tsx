import React from 'react';

interface PortraitProps {
  size?: number;
  mood?: 'smug' | 'angry' | 'friendly' | 'excited' | 'hint';
  className?: string;
}

/**
 * Original WARSAIL character portrait: Kratos the Cyber-Trickster.
 * Plum hood, lavender lightning-chevron visor, floating geometric collar, key scepter.
 * Totally original comic cyber-villain—no God of War design elements.
 */
export const KratosPortrait: React.FC<PortraitProps> = ({
  size = 76,
  mood = 'smug',
  className,
}) => {
  const visorColor = mood === 'angry' ? '#FB7185' : '#DDD6FE';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      className={className}
      aria-label="Kratos, the cyber-villain"
    >
      <circle cx="48" cy="48" r="44" fill="#EDE9FE" stroke="#13203B" strokeWidth="4" />
      {/* Cape shoulders */}
      <path d="M16 82L30 48H66L80 82H16Z" fill="#4C1D95" stroke="#13203B" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M32 54L48 76L64 54H32Z" fill="#6D28D9" stroke="#13203B" strokeWidth="3" strokeLinejoin="round" />
      <polygon points="48,57 55,66 48,75 41,66" fill="#DDD6FE" />
      {/* Hood */}
      <path d="M22 50L48 12L74 50L64 58H32L22 50Z" fill="#5B21B6" stroke="#13203B" strokeWidth="3.5" strokeLinejoin="round" />
      {/* Mask */}
      <rect x="29" y="34" width="38" height="20" rx="9" fill="#13203B" />
      {/* Crooked lightning visor */}
      <path
        d={mood === 'angry' ? 'M35 42L44 47L52 47L61 42' : 'M35 44L44 40L50 48L61 42'}
        stroke={visorColor}
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Expressive brows */}
      {mood === 'angry' ? (
        <>
          <path d="M32 32L44 37" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M64 32L52 37" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
        </>
      ) : (
        <path d="M36 33L46 31" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
      )}
      {/* Floating trickster key sparkle */}
      <circle cx="76" cy="24" r="5" fill="#F59E0B" stroke="#13203B" strokeWidth="2.5" />
      <path d="M76 29V40" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
};

/**
 * Original WARSAIL guide portrait: Biwi the teal clockwork lantern-bird.
 */
export const BiwiPortrait: React.FC<PortraitProps> = ({
  size = 76,
  mood = 'friendly',
  className,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      className={className}
      aria-label="Biwi, your friendly guide"
    >
      <circle cx="48" cy="48" r="44" fill="#CCFBF1" stroke="#13203B" strokeWidth="4" />
      {/* Tiny wings */}
      <path d="M18 54C16 40 24 36 30 44L28 62C22 62 19 59 18 54Z" fill="#0B7568" stroke="#13203B" strokeWidth="3.2" />
      <path d="M78 54C80 40 72 36 66 44L68 62C74 62 77 59 78 54Z" fill="#0B7568" stroke="#13203B" strokeWidth="3.2" />
      {/* Round body */}
      <ellipse cx="48" cy="52" rx="24" ry="26" fill="#0E9F8E" stroke="#13203B" strokeWidth="3.5" />
      {/* Cream belly / face patch */}
      <ellipse cx="48" cy="56" rx="16" ry="18" fill="#FBF5E8" stroke="#13203B" strokeWidth="2.5" />
      {/* Amber lantern crest */}
      <path d="M48 16L55 27H41L48 16Z" fill="#F59E0B" stroke="#13203B" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="48" cy="24" r="3" fill="#FEF3C7" />
      {/* Eyes */}
      <circle cx="40" cy="47" r="5" fill="#13203B" />
      <circle cx="56" cy="47" r="5" fill="#13203B" />
      <circle cx="41.5" cy="45.5" r="2" fill="#FFFFFF" />
      <circle cx="57.5" cy="45.5" r="2" fill="#FFFFFF" />
      {/* Beak */}
      <path d="M44 54L48 61L52 54H44Z" fill="#F59E0B" stroke="#13203B" strokeWidth="2.5" strokeLinejoin="round" />
      {/* Scarf */}
      <path d="M31 66Q48 73 65 66L63 73Q48 79 33 73Z" fill={mood === 'hint' ? '#F59E0B' : '#7C3AED'} stroke="#13203B" strokeWidth="2.5" />
    </svg>
  );
};
