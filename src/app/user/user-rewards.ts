export function calculateWinReward(
  outcome: 'win' | 'loss' | 'draw',
  mode: 'computer' | 'human'
): { coins: number; points: number } {
  if (outcome !== 'win') {
    return { coins: 0, points: 0 };
  }

  return {
    coins: 15,
    points: mode === 'human' ? 15 : 0,
  };
}
