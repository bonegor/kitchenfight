import type { EnemyDef } from './enemies';
import { BOSS_TACTICS } from './bosses/encounters';

/** One practical counter to the move the player actually met. Shared by the
 * collection, the in-game guide and the retry screen. */
export function dodgeTip(d: EnemyDef): string {
  switch (d.behavior) {
    case 'boss': return BOSS_TACTICS[d.id];
    case 'swarm': return 'Keep circling. Draw the group into a line for your next swing.';
    case 'charger': return 'Step sideways before the arrows light up all the way.';
    case 'ranged': return (d.params?.count ?? 1) > 1
      ? 'Watch for the spark. Two shots follow. Move sideways until both pass.'
      : 'When the spark grows, move across the line of fire. It aims at your feet.';
    case 'lobber': return 'It aims ahead of you. Turn as it throws and step clear of the landing ring.';
    case 'hopper': return d.split
      ? 'Step past the landing spot. Smaller hoppers spill out when it breaks.'
      : 'Let it jump, then pass while it pauses on the ground.';
    case 'slither': return 'Give the zigzag room. Step past as it swings away from you.';
    case 'roller': return 'Step sideways at the last moment. It takes time to turn around.';
    case 'orbiter': return 'The orbit gets tighter. Move out through a gap early.';
    case 'puddler': return 'Lead it around the edge. Leave the middle clear of slowing puddles.';
    case 'kamikaze': return 'Leave the ring before the tin’s fuse burns all the way around.';
    case 'support': return 'It speeds up nearby enemies. Catch it in a swing before the crowd arrives.';
    case 'strafe': return 'It changes sides as it approaches. Leave yourself a wide exit.';
    case 'leaper': return 'It crouches before it jumps. Step out of the landing ring.';
    case 'summoner': return 'Close the distance before it can call another group.';
    case 'burster': return 'The arrows show where each shot will fly. Back away and slip through a gap.';
    case 'aura': return 'Its aura slows you down. Give it a wide berth.';
    case 'devourer': return 'It grows by eating other enemies. Break up the group around it.';
    case 'ghost': return 'Slip through when it fades. Your weapons hit when it reappears.';
    case 'chase':
      if (d.layers) return 'Each layer softens the blow. Land repeated hits to peel it down.';
      if (d.split) return 'Keep your distance as it breaks apart. The pieces chase you too.';
      if (d.heavy) return 'It shrugs off a shove. Circle around the outside of its path.';
      return 'Walk in a wide arc to bring pursuers together for a single sweep.';
  }
}
