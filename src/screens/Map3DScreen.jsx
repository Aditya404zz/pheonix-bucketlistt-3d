import React from 'react';
import RishikeshOpenWorldScreen from './RishikeshOpenWorldScreen';

// Upgraded Classic Step 4 / Destination 3D Map wrapper -> Full IRL Rishikesh Open World + Treasure Hunt
export default function Map3DScreen({
  onExploreHotspot,
  onPlayMiniGame,
  onOpenVibeQuiz,
  onOpenLeaderboard,
  onTreasureProgress,
  onUnlockTreasureBadge,
  playerProfile,
}) {
  return (
    <RishikeshOpenWorldScreen
      initialSpotId="tapovan"
      playerProfile={playerProfile}
      onPlayMiniGame={onPlayMiniGame}
      onOpenVibeQuiz={onOpenVibeQuiz}
      onOpenDestination={() => onExploreHotspot?.({ id: 'rafting' })}
      onOpenLeaderboard={onOpenLeaderboard}
      onTreasureProgress={onTreasureProgress}
      onUnlockTreasureBadge={onUnlockTreasureBadge}
    />
  );
}
