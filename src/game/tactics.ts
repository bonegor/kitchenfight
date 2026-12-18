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
      ? 'Move sideways past both shots. Turn back after the second one clears.'
      : 'It aims where you are standing. Keep moving across its line of fire.';
    case 'lobber': return 'Change direction as it throws. Stay out of the spill when it lands.';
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
    case 'leaper': return 'Step across its jump and keep clear of the landing spot.';
    case 'summoner': return 'Close the distance before it can call another group.';
    case 'burster': return 'Back away to open gaps in the ring, then pass between shots.';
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
