import assert from 'node:assert/strict';
import test from 'node:test';
import { firestorePlayer } from '../src/data/firestorePlayer.ts';
import { availableStatistics, isBetterStatistic } from '../src/data/playerStatistics.ts';

test('maps available Firestore statistics without inventing missing values', () => {
  const player = firestorePlayer('player', {
    Name: 'Player', Team: 'Team', Position: 'QB', G: '10',
    'Pass Att': '100', 'Pass Com': '55', 'Pass Yds': '1,234', 'Pass TD': '12', Int: '3'
  });
  assert.equal(player.passingYards, 1234);
  assert.equal(player.passingTouchdowns, 12);
  assert.equal(player.rushingTouchdowns, null);
  assert.equal(player.touchdowns, null);
  assert.equal(firestorePlayer('bad', { Name: 'Player', Team: 'Team', Position: 'QB', Int: 'bad' }), null);
});

test('compares the union of available statistics and preserves zero', () => {
  const passer = firestorePlayer('passer', { Name: 'A', Team: 'X', Position: 'QB', 'Pass TD': '12', Int: '3' });
  const runner = firestorePlayer('runner', { Name: 'B', Team: 'Y', Position: 'RB', 'Rush TD': '7', 'Rush Yds': '0' });
  const keys = availableStatistics(passer, runner).map(stat => stat.key);
  assert.ok(keys.includes('passingTouchdowns'));
  assert.ok(keys.includes('rushingTouchdowns'));
  assert.ok(keys.includes('rushingYards'));
  assert.ok(!keys.includes('touchdowns'));
  assert.equal(runner.rushingYards, 0);
  assert.equal(isBetterStatistic(2, 5, 'lower'), true);
  assert.equal(isBetterStatistic(null, 5, 'higher'), false);
  assert.equal(isBetterStatistic(5, 2, 'none'), false);
});
