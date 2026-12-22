import type { StoryBeat } from '../types/game';

export const KRATOS_EXIT_LINE = 'I hate you guys! You never let me win!';

export const OPENING_STORY_BEATS: StoryBeat[] = [
  {
    id: 'open-1',
    speaker: 'narrator',
    speakerName: 'Patchwork — Moments After the Storm',
    text: 'Dark purple clouds curl above Patchwork. Half the market lanterns flicker out, the Login Gate leans askew, and villagers huddle around the square whispering about the stranger in the zigzag visor.',
    mood: 'storm',
  },
  {
    id: 'open-2',
    speaker: 'kratos',
    speakerName: 'Kratos (Cyber-Trickster)',
    text: 'Behold! I am Kratos, Grand Master of Unlocked Gates and Collector of Very Silly Passwords! Your village left every latch open like a picnic basket!',
    mood: 'dramatic',
  },
  {
    id: 'open-3',
    speaker: 'kratos',
    speakerName: 'Kratos',
    text: 'I did not even need a secret spell! Just a crooked peek and a loud knock. Tidy up if you dare—I will return the second you press that shiny button!',
    mood: 'comic',
  },
  {
    id: 'open-4',
    speaker: 'narrator',
    speakerName: 'A Quiet Flutter',
    text: 'With a theatrical puff of violet confetti, Kratos vanishes over the ridge. A small teal lantern-bird drops softly onto the cobblestones beside you.',
    mood: 'friendly',
  },
  {
    id: 'open-5',
    speaker: 'biwi',
    speakerName: 'Biwi (Your Guide)',
    text: 'Hi! I am Biwi. Take a breath—Patchwork is only a safe training village, and Kratos only tests the fictional rules we forget to fix.',
    mood: 'friendly',
  },
  {
    id: 'open-6',
    speaker: 'biwi',
    speakerName: 'Biwi',
    text: 'Click any building to inspect it, check our Security Checklist, make real repairs, and press Ready for Attack only when you decide you are prepared!',
    mood: 'hopeful',
  },
];

export const SIMULATION_SAFETY_NOTE =
  'WARSAIL is a safe, fictional game simulation. Every attack, building setting, and evidence item is deterministic in-game data. Nothing here scans, accesses, or attacks real computers, websites, accounts, or networks.';

export const PASSED_DISCLAIMER =
  'Passing all scenarios in a village means it stopped the specific simulated attacks included in WARSAIL—never that a real system is impossible to attack.';
