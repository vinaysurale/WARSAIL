import React from 'react';

interface PortraitProps {
  size?: number;
  mood?: 'smug' | 'angry' | 'friendly' | 'excited' | 'hint';
  className?: string;
}

/**
 * Original WARSAIL portrait: Kratos, a theatrical storm-forged warlord.
 */
export const KratosPortrait: React.FC<PortraitProps> = ({
  size = 76,
  mood = 'smug',
  className,
}) => {
  const visorColor = mood === 'angry' ? '#FF877B' : '#C5A6FF';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      className={className}
      aria-label="Kratos, the cyber-villain"
    >
      <circle cx="48" cy="48" r="44" fill="#292735" stroke="#92784C" strokeWidth="4" />
      {/* Split mantle and forged breastplate */}
      <path d="M16 82L28 48H68L80 82H16Z" fill="#38264F" stroke="#11131D" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M30 53L48 45L66 53L62 79H34L30 53Z" fill="#45414D" stroke="#11131D" strokeWidth="3" strokeLinejoin="round" />
      <polygon points="48,57 55,67 48,77 41,67" fill="#A57BE0" />
      {/* Original angular warlord helm */}
      <path d="M22 49L28 25L39 32L48 15L57 32L68 25L74 49L65 58H31L22 49Z" fill="#20202B" stroke="#11131D" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M28 29L38 35L37 46L29 44Z M68 29L58 35L59 46L67 44Z" fill="#514B5B" />
      {/* Storm slit */}
      <path
        d={mood === 'angry' ? 'M35 43L44 46L52 46L61 43' : 'M35 44L44 42L52 42L61 44'}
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
      {/* Small rune ring */}
      <circle cx="77" cy="24" r="7" fill="#282132" stroke="#C5A6FF" strokeWidth="2.5" />
      <path d="M73 24H81M77 20V28" stroke="#C5A6FF" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
};

/**
 * Original WARSAIL guide portrait: Biwi, the mechanical owl companion.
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
      <circle cx="48" cy="48" r="44" fill="#15272B" stroke="#92784C" strokeWidth="4" />
      {/* Tiny wings */}
      <path d="M18 54C16 40 24 36 30 44L28 62C22 62 19 59 18 54Z" fill="#14776F" stroke="#111B22" strokeWidth="3.2" />
      <path d="M78 54C80 40 72 36 66 44L68 62C74 62 77 59 78 54Z" fill="#14776F" stroke="#111B22" strokeWidth="3.2" />
      {/* Round body */}
      <ellipse cx="48" cy="52" rx="24" ry="26" fill="#14776F" stroke="#111B22" strokeWidth="3.5" />
      {/* Cream belly / face patch */}
      <ellipse cx="48" cy="56" rx="16" ry="18" fill="#FBF5E8" stroke="#13203B" strokeWidth="2.5" />
      {/* Amber lantern crest */}
      <path d="M48 16L55 27H41L48 16Z" fill="#F59E0B" stroke="#13203B" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="48" cy="24" r="3" fill="#FEF3C7" />
      {/* Eyes */}
      <circle cx="40" cy="47" r="7" fill="#38E6D1" opacity=".22" />
      <circle cx="56" cy="47" r="7" fill="#38E6D1" opacity=".22" />
      <circle cx="40" cy="47" r="4.5" fill="#38E6D1" />
      <circle cx="56" cy="47" r="4.5" fill="#38E6D1" />
      <circle cx="41" cy="46" r="1.4" fill="#FFFFFF" />
      <circle cx="57" cy="46" r="1.4" fill="#FFFFFF" />
      {/* Beak */}
      <path d="M44 54L48 61L52 54H44Z" fill="#F59E0B" stroke="#13203B" strokeWidth="2.5" strokeLinejoin="round" />
      {/* Scarf */}
      <path d="M31 66Q48 73 65 66L63 73Q48 79 33 73Z" fill={mood === 'hint' ? '#F59E0B' : '#7C3AED'} stroke="#13203B" strokeWidth="2.5" />
    </svg>
  );
};
