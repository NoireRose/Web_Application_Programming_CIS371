<script setup lang="ts">
import type {Player} from '../types/Player';

defineProps<{
  player: Player;
}>();
</script>

<template>
  <div class="player-card">
    <div class="player-card-top">
      <span class="player-number">#{{player.number}}</span>
      <span class="position-tag">{{player.position}}</span>
    </div>

    <h3>{{player.name}}</h3>
    <p class="player-team">{{player.team}}</p>

    <div class="player-stats">
      <div>
        <strong>{{player.touchdowns}}</strong>
        <span>TDs</span>
      </div>

      <div>
        <strong>{{player.passingYards || player.rushingYards || player.receivingYards}}</strong>
        <span>
          {{
            player.position === 'QB' ? 'Pass YDS' :
            player.position === 'RB' ? 'Rush YDS' :
            player.position === 'WR' ? 'Rec YDS' :
            'YDS'
          }}
        </span>
      </div>
    </div>

    <RouterLink to="/compare" class="card-link">
      Compare Players →
    </RouterLink>
  </div>
</template>
