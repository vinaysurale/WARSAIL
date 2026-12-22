import type { BadgeDefinition, BadgeId } from '../types/game';

export const BADGES: Record<BadgeId, BadgeDefinition> = {
  patchworkPioneer: {
    id: 'patchworkPioneer',
    title: 'Patchwork Pioneer',
    description: 'Stopped every simulated scenario in Patchwork and learned the defense loop.',
    color: '#0E9F8E',
    icon: 'compass',
  },
  gatekeeper: {
    id: 'gatekeeper',
    title: 'Gatekeeper',
    description: 'Hardened Gatefall accounts, passwords, and fictional SSH access.',
    color: '#3B6EA5',
    icon: 'key',
  },
  lanternLocksmith: {
    id: 'lanternLocksmith',
    title: 'Lantern Locksmith',
    description: 'Sealed Webhaven message paths with fictional HTTPS and safe forms.',
    color: '#D97706',
    icon: 'lock',
  },
  keystoneKeeper: {
    id: 'keystoneKeeper',
    title: 'Keystone Keeper',
    description: 'Applied least-privilege file access across Keyrock.',
    color: '#6D28D9',
    icon: 'shield',
  },
  signalWarden: {
    id: 'signalWarden',
    title: 'Signal Warden',
    description: 'Locked down Signalwood firewall rules and closed unnecessary routes.',
    color: '#0D9488',
    icon: 'radar',
  },
  ironrootChief: {
    id: 'ironrootChief',
    title: 'Ironroot Chief',
    description: 'Updated Ironroot tools, trimmed unused services, and lit the Watchtower alerts.',
    color: '#C2410C',
    icon: 'flame',
  },
  eagleEye: {
    id: 'eagleEye',
    title: 'Eagle Eye',
    description: 'Inspected every single building in a village before pressing Ready for Attack.',
    color: '#15803D',
    icon: 'eye',
  },
  firstTryShield: {
    id: 'firstTryShield',
    title: 'First-Try Shield',
    description: 'Blocked a Kratos scenario cleanly on your very first attempt.',
    color: '#2563EB',
    icon: 'star',
  },
  substanceOverSparkle: {
    id: 'substanceOverSparkle',
    title: 'Substance Over Sparkle',
    description: 'Stopped a scenario without buying cosmetic decorations.',
    color: '#0F766E',
    icon: 'sparkles',
  },
  villageGuardian: {
    id: 'villageGuardian',
    title: 'Village Guardian',
    description: 'Protected all seven villages and passed the Lastlight finale.',
    color: '#7C3AED',
    icon: 'crown',
  },
};

export const BADGE_ORDER: BadgeId[] = [
  'patchworkPioneer',
  'gatekeeper',
  'lanternLocksmith',
  'keystoneKeeper',
  'signalWarden',
  'ironrootChief',
  'eagleEye',
  'firstTryShield',
  'substanceOverSparkle',
  'villageGuardian',
];
