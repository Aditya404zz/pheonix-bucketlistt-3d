import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Compass } from 'lucide-react';
import Navbar from './components/Navbar';
import JourneyFooter from './components/JourneyFooter';
import BookingHandoffModal from './components/BookingHandoffModal';
import LandingScreen from './screens/LandingScreen';
import AdventureSelectionScreen from './screens/AdventureSelectionScreen';
import AdventureQuizScreen from './screens/AdventureQuizScreen';
import AdventureRewardsScreen from './screens/AdventureRewardsScreen';
import LeaderboardScreen from './screens/LeaderboardScreen';
import DiscoverScreen from './screens/DiscoverScreen';
import QuizScreen from './screens/QuizScreen';
import ImmersiveScreen from './screens/ImmersiveScreen';
import FeelAdventureScreen from './screens/FeelAdventureScreen';
import SquadScreen from './screens/SquadScreen';
import ConfidenceScreen from './screens/ConfidenceScreen';
import CelebrateScreen from './screens/CelebrateScreen';

const GameViewport = lazy(() => import('./components/GameViewport'));
const BucketlisttHubScreen = lazy(() => import('./screens/BucketlisttHubScreen'));
const OrbitHomeScreen = lazy(() => import('./screens/OrbitHomeScreen'));
const SmartDiscoverScreen = lazy(() => import('./screens/SmartDiscoverScreen'));
const DestinationDetailScreen = lazy(() => import('./screens/DestinationDetailScreen'));
const ExperienceDetailScreen = lazy(() => import('./screens/ExperienceDetailScreen'));
const WishlistScreen = lazy(() => import('./screens/WishlistScreen'));
const SquadDecisionRoomScreen = lazy(() => import('./screens/SquadDecisionRoomScreen'));
const TripPlannerScreen = lazy(() => import('./screens/TripPlannerScreen'));
const Map3DScreen = lazy(() => import('./screens/Map3DScreen'));
const RishikeshOpenWorldScreen = lazy(() => import('./screens/RishikeshOpenWorldScreen'));
import { loadTreasureState } from './data/openWorldData';
import {
  ADVENTURE_MAP,
  TOTAL_EXPLORER_BADGES,
  TREASURE_BADGE,
  loadDemoLeaderboard,
  loadPlayerProfile,
  recordRunToLeaderboard,
  savePlayerProfile,
} from './data/adventuresConfig';
import { DESTINATIONS, DESTINATION_MAP, EXPERIENCE_MAP, EXPERIENCES } from './data/destinationsData';
import { JOURNEY_STAGES, SAMPLE_FRIENDS, generateAdventureProfile } from './data/rishikeshData';
import { stopCurrentGame } from './games/gameManager';
import {
  createNamedCollection,
  deleteNamedCollection,
  loadWishlistState,
  toggleCompareExperience,
  toggleExperienceInCollection,
  toggleSavedDestination,
  toggleSavedExperience,
} from './modules/wishlists';
import { loadSquadRoomState } from './modules/squadVoting';
import { addExperienceToDay, loadItineraryState } from './modules/itinerary';

export default function App() {
  // Initial short loading screen for AAA game polish
  const [bootLoading, setBootLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setBootLoading(false), 550);
    return () => clearTimeout(t);
  }, []);

  // Primary view state:
  // Game flow: 'landing' | 'adventures' | 'play' | 'adventure_quiz' | 'rewards' | 'leaderboard'
  // Platform flow (preserved): 'orbit' | 'discover' | 'destination' | 'experience' | 'wishlist' | 'squad' | 'planner' | 'classic'
  const [activeView, setActiveView] = useState('landing');
  const [activeAdventureId, setActiveAdventureId] = useState('rafting');
  const [tourInitialSpot, setTourInitialSpot] = useState('tapovan');
  const [gameReturnView, setGameReturnView] = useState('adventures');
  const [treasureCount, setTreasureCount] = useState(() => loadTreasureState().foundIds.length);
  const [lastRunSummary, setLastRunSummary] = useState(null);
  const [playerProfile, setPlayerProfile] = useState(() => loadPlayerProfile());
  const [leaderboardEntries, setLeaderboardEntries] = useState(() => loadDemoLeaderboard());
  const [passItemIds, setPassItemIds] = useState(['blt-rafting-16', 'blt-zipline', 'blt-camp-shivpuri']);

  // Existing multi-destination platform state
  const [selectedDestinationId, setSelectedDestinationId] = useState('rishikesh');
  const [discoverDestinationFilter, setDiscoverDestinationFilter] = useState('all');
  const [selectedExperienceId, setSelectedExperienceId] = useState('exp-rishikesh-rafting');
  const [wishlistState, setWishlistState] = useState(() => loadWishlistState());
  const [squadRoomState, setSquadRoomState] = useState(() => loadSquadRoomState());
  const [itineraryState, setItineraryState] = useState(() => loadItineraryState());
  const [handoffContext, setHandoffContext] = useState(null);

  // Classic Rishikesh 8-step journey state (preserved)
  const [screenIndex, setScreenIndex] = useState(0);
  const [selectedActivity, setSelectedActivity] = useState('rafting');
  const [selectedPersonality, setSelectedPersonality] = useState('thrill');
  const [quizAnswers, setQuizAnswers] = useState({
    experienceType: 'thrill',
    preferredActivity: 'rafting',
    companions: 'friends',
  });
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [adventureProfile, setAdventureProfile] = useState(() =>
    generateAdventureProfile({
      experienceType: 'thrill',
      preferredActivity: 'rafting',
      companions: 'friends',
    })
  );

  const [groupName, setGroupName] = useState('Shivpuri Rapids Crew');
  const [members, setMembers] = useState([
    { id: 'host', name: 'You (Captain)', role: 'Trip Starter', initials: 'YO', color: '#C8F169', isHost: true },
    SAMPLE_FRIENDS[0],
    SAMPLE_FRIENDS[1],
  ]);
  const [squadActivities, setSquadActivities] = useState(['rafting', 'camping']);

  const activeDestination = DESTINATION_MAP[selectedDestinationId] || DESTINATIONS[0];
  const activeExperience = EXPERIENCE_MAP[selectedExperienceId] || EXPERIENCES[0];

  const navigateView = (view) => {
    if (view !== 'play') {
      stopCurrentGame();
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpen3DTour = (spotId = 'tapovan') => {
    stopCurrentGame();
    setTourInitialSpot(spotId || 'tapovan');
    setTreasureCount(loadTreasureState().foundIds.length);
    setActiveView('tour3d');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Launch any of the 6 playable 3D mini-games (optionally returning to 3D Open World)
  const handlePlayAdventure = (adventureId, sourceView = 'adventures', fromSpotId = null) => {
    stopCurrentGame();
    const validId = ADVENTURE_MAP[adventureId] ? adventureId : 'rafting';
    setGameReturnView(sourceView === 'tour3d' ? 'tour3d' : 'adventures');
    if (fromSpotId) setTourInitialSpot(fromSpotId);
    setActiveAdventureId(validId);
    setActiveView('play');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleUnlockTreasureBadge = (treasureXp = 1200) => {
    setTreasureCount(loadTreasureState().foundIds.length);
    const badgeName = TREASURE_BADGE.badge.name;
    const nextBadges = playerProfile.unlockedBadges.includes(badgeName)
      ? playerProfile.unlockedBadges
      : [...playerProfile.unlockedBadges, badgeName];
    const updated = {
      ...playerProfile,
      bestScores: {
        ...playerProfile.bestScores,
        treasure: Math.max(playerProfile.bestScores?.treasure || 0, Math.round(treasureXp)),
      },
      unlockedBadges: nextBadges,
    };
    savePlayerProfile(updated);
    setPlayerProfile(updated);
    setLeaderboardEntries(recordRunToLeaderboard(updated, 'treasure', treasureXp));
  };

  // Handle adventure completion -> update badges/scores/leaderboard -> open Rewards & Booking Conversion
  const handleCompleteAdventure = (adventureId, summary) => {
    const adv = ADVENTURE_MAP[adventureId];
    const score = Math.round(summary?.score || 0);
    const badgeName = summary?.badgeEarned || adv?.badge?.name;

    const nextBest = Math.max(playerProfile.bestScores?.[adventureId] || 0, score);
    const nextBadges =
      badgeName && !playerProfile.unlockedBadges.includes(badgeName)
        ? [...playerProfile.unlockedBadges, badgeName]
        : playerProfile.unlockedBadges;

    const updated = {
      ...playerProfile,
      bestScores: { ...playerProfile.bestScores, [adventureId]: nextBest },
      unlockedBadges: nextBadges,
      completedRuns: (playerProfile.completedRuns || 0) + 1,
    };
    savePlayerProfile(updated);
    setPlayerProfile(updated);
    setLeaderboardEntries(recordRunToLeaderboard(updated, adventureId, score));

    setLastRunSummary(summary);
    setActiveAdventureId(adventureId);
    setActiveView('rewards');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateNickname = (newNick) => {
    setPlayerProfile((prev) => {
      const updated = { ...prev, nickname: newNick };
      savePlayerProfile(updated);
      return updated;
    });
  };

  const navigateToClassic = (idx) => {
    stopCurrentGame();
    const clamped = Math.max(0, Math.min(JOURNEY_STAGES.length - 1, idx));
    setActiveView('classic');
    setScreenIndex(clamped);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleSaveExperience = (expId) => {
    setWishlistState((prev) => toggleSavedExperience(prev, expId));
  };

  const handleToggleSaveDestination = (destId) => {
    setWishlistState((prev) => toggleSavedDestination(prev, destId));
  };

  const handleToggleInCollection = (colId, expId) => {
    setWishlistState((prev) => toggleExperienceInCollection(prev, colId, expId));
  };

  const handleCreateCollection = (name, desc) => {
    setWishlistState((prev) => createNamedCollection(prev, name, desc));
  };

  const handleDeleteCollection = (colId) => {
    setWishlistState((prev) => deleteNamedCollection(prev, colId));
  };

  const handleToggleCompare = (expId) => {
    setWishlistState((prev) => toggleCompareExperience(prev, expId));
  };

  const handleAddToPlanner = (expId, dayNum = 1) => {
    setItineraryState((prev) => addExperienceToDay(prev, expId, dayNum));
  };

  const handleTogglePassItem = (itemId) => {
    setPassItemIds((prev) =>
      prev.includes(itemId) ? prev.filter((x) => x !== itemId) : [...prev, itemId]
    );
  };

  const handleSyncPassToApp = (selectedItems) => {
    const destToExpId = {
      rishikesh: 'exp-rishikesh-rafting',
      manali: 'exp-manali-solang-glide',
      coorg: 'exp-coorg-tadiandamol',
      hampi: 'exp-hampi-boulders',
      goa: 'exp-goa-kayaking',
      meghalaya: 'exp-meghalaya-canyon',
      udaipur: 'exp-udaipur-pichola',
      munnar: 'exp-munnar-kolukkumalai',
    };
    selectedItems.forEach((item, idx) => {
      let expId = destToExpId[item.destinationId] || 'exp-rishikesh-rafting';
      if (item.id.includes('camp')) expId = 'exp-rishikesh-camping';
      if (item.id.includes('trek')) expId = 'exp-rishikesh-trek';
      setItineraryState((prev) => addExperienceToDay(prev, expId, (idx % 2) + 1));
    });
  };

  const handleOpenDiscovery = (destFilter = 'all') => {
    setDiscoverDestinationFilter(destFilter || 'all');
    navigateView('discover');
  };

  const handleOpenExperience = (expId) => {
    setSelectedExperienceId(expId);
    navigateView('experience');
  };

  const handleEnterDestination = (destId) => {
    setSelectedDestinationId(destId);
    navigateView('destination');
  };

  const handleUpdateQuizAnswer = (questionId, value) => {
    setQuizAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleCompleteQuiz = (profile, updatedAnswers) => {
    setQuizCompleted(true);
    setAdventureProfile(profile);
    if (updatedAnswers?.preferredActivity) {
      setSelectedActivity(updatedAnswers.preferredActivity);
      setSquadActivities((prev) =>
        prev.includes(updatedAnswers.preferredActivity)
          ? prev
          : [updatedAnswers.preferredActivity, ...prev]
      );
    }
  };

  const handleAddMember = (member) => {
    setMembers((prev) => {
      if (prev.some((m) => m.id === member.id)) return prev;
      return [...prev, member];
    });
  };

  const handleRemoveMember = (id) => {
    setMembers((prev) => prev.filter((m) => m.id !== id));
  };

  const handleToggleSquadActivity = (activityId) => {
    setSquadActivities((prev) => {
      if (prev.includes(activityId)) {
        return prev.length > 1 ? prev.filter((id) => id !== activityId) : prev;
      }
      return [...prev, activityId];
    });
  };

  const handleExploreHotspot = (hotspot) => {
    if (hotspot.id === 'camps') {
      navigateToClassic(5);
    } else {
      navigateToClassic(4);
    }
  };

  if (bootLoading) {
    return (
      <div className="min-h-screen bg-[#050507] bg-grid-modern flex flex-col items-center justify-center gap-5 text-center px-4">
        <div className="w-16 h-16 rounded-2xl bg-[#D2FF3A] flex items-center justify-center animate-pulse shadow-[0_0_40px_rgba(210,255,58,0.45)]">
          <Compass className="w-8 h-8 text-[#050507]" />
        </div>
        <div className="space-y-1.5">
          <div className="font-editorial text-lg font-bold tracking-[0.22em] uppercase text-[#FAFAFA]">
            BUCKETLISTT
          </div>
          <div className="text-xs text-[#00E5FF] font-mono tracking-widest uppercase">
            Booting 3D Adventure Engine...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen flex flex-col bg-[#050507] text-[#FAFAFA]">
      {/* Gen-Z Obsidian Mesh Aurora & Subtle Mountain Depth Backdrop */}
      {activeView !== 'play' && activeView !== 'landing' && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-grid-modern">
          <img
            src="./images/adventures/trekking.jpg"
            alt=""
            className="w-full h-full object-cover opacity-14 scale-105 blur-[3px] saturate-125"
          />
          <div
            className="animate-aurora absolute -top-24 -left-24 w-[520px] h-[520px] rounded-full blur-[130px] opacity-25"
            style={{ background: 'radial-gradient(circle, #00E5FF, transparent 70%)' }}
          />
          <div
            className="animate-aurora absolute top-12 -right-24 w-[540px] h-[540px] rounded-full blur-[140px] opacity-20"
            style={{ background: 'radial-gradient(circle, #FF5E2B, transparent 70%)' }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, rgba(5, 5, 7, 0.72), rgba(5, 5, 7, 0.92) 55%, #050507)',
            }}
          />
        </div>
      )}

      {activeView !== 'play' && (
        <Navbar
          activeView={activeView}
          onNavigateView={navigateView}
          activeDestinationName={activeDestination.name}
          wishlistCount={wishlistState.savedExperienceIds.length}
          squadName={activeView === 'classic' ? groupName || 'Rishikesh Crew' : squadRoomState.squadName}
          memberCount={activeView === 'classic' ? members.length : squadRoomState.members.length}
          classicStepIndex={screenIndex}
          onNavigateClassic={navigateToClassic}
          badgeCount={playerProfile.unlockedBadges.length}
          totalBadgeCount={TOTAL_EXPLORER_BADGES}
          treasureCount={treasureCount}
          playerNickname={playerProfile.nickname}
          passCount={passItemIds.length}
        />
      )}

      <main className="relative z-10 flex-1">
        <Suspense
          fallback={
            <div className="min-h-[60vh] flex items-center justify-center text-xs uppercase tracking-[0.2em] text-[#22D3EE]">
              Loading Adventure Module...
            </div>
          }
        >
        {/* NEW: Bucketlistt — Play Before You Go Game Flow */}
        {activeView === 'landing' && (
          <LandingScreen
            destinations={DESTINATIONS}
            selectedDestinationId={selectedDestinationId}
            onSelectDestination={setSelectedDestinationId}
            onEnterDestination={handleEnterDestination}
            onStartAdventure={() => navigateView('adventures')}
            onOpen3DTour={() => handleOpen3DTour('tapovan')}
            onExploreRealExperiences={() => navigateView('discover')}
            onOpenAllInOneHub={() => navigateView('bucketlistt_hub')}
            onOpenQuiz={() => navigateView('adventure_quiz')}
            onOpenLeaderboard={() => navigateView('leaderboard')}
            onSelectAdventureDirect={(advId) => handlePlayAdventure(advId, 'adventures')}
            treasureCount={treasureCount}
          />
        )}

        {activeView === 'bucketlistt_hub' && (
          <BucketlisttHubScreen
            playerProfile={playerProfile}
            selectedIds={passItemIds}
            onTogglePassItem={handleTogglePassItem}
            onSyncPassToApp={handleSyncPassToApp}
            onPlayAdventure={handlePlayAdventure}
            onOpenDestination={handleEnterDestination}
            onOpenSquadRoom={() => navigateView('squad')}
            onOpenPlanner={() => navigateView('planner')}
            onOpenQuiz={() => navigateView('adventure_quiz')}
          />
        )}

        {activeView === 'tour3d' && (
          <RishikeshOpenWorldScreen
            initialSpotId={tourInitialSpot}
            playerProfile={playerProfile}
            onPlayMiniGame={(gameId, spotId) => handlePlayAdventure(gameId, 'tour3d', spotId)}
            onOpenVibeQuiz={() => navigateView('adventure_quiz')}
            onOpenDestination={(destId) => handleEnterDestination(destId || 'rishikesh')}
            onOpenLeaderboard={() => navigateView('leaderboard')}
            onTreasureProgress={(count) => setTreasureCount(count)}
            onUnlockTreasureBadge={(xp) => {
              setTreasureCount(loadTreasureState().foundIds.length);
              handleUnlockTreasureBadge(xp);
            }}
          />
        )}

        {activeView === 'adventures' && (
          <AdventureSelectionScreen
            playerProfile={playerProfile}
            treasureCount={treasureCount}
            onPlayAdventure={(advId) => handlePlayAdventure(advId, 'adventures')}
            onOpen3DTour={() => handleOpen3DTour('tapovan')}
            onOpenQuiz={() => navigateView('adventure_quiz')}
            onOpenLeaderboard={() => navigateView('leaderboard')}
            onExploreRealExperiences={() => navigateView('discover')}
          />
        )}

        {activeView === 'play' && (
          <GameViewport
            adventureId={activeAdventureId}
            onCompleteAdventure={handleCompleteAdventure}
            onReturnToSelection={() =>
              gameReturnView === 'tour3d'
                ? handleOpen3DTour(tourInitialSpot)
                : navigateView('adventures')
            }
            returnLabel={gameReturnView === 'tour3d' ? 'Open World' : 'Adventures'}
          />
        )}

        {activeView === 'adventure_quiz' && (
          <AdventureQuizScreen
            onPlayAdventure={(advId) => handlePlayAdventure(advId, 'adventures')}
            onBackToSelection={() => navigateView('adventures')}
          />
        )}

        {activeView === 'rewards' && (
          <AdventureRewardsScreen
            adventureId={activeAdventureId}
            runSummary={lastRunSummary}
            playerProfile={playerProfile}
            onReplayAdventure={() => handlePlayAdventure(activeAdventureId, gameReturnView, tourInitialSpot)}
            onReturnToSelection={() =>
              gameReturnView === 'tour3d'
                ? handleOpen3DTour(tourInitialSpot)
                : navigateView('adventures')
            }
            returnLabel={gameReturnView === 'tour3d' ? 'Back to 3D Open World' : 'Try Another Adventure'}
            onOpenLeaderboard={() => navigateView('leaderboard')}
            onOpenAllInOneHub={() => navigateView('bucketlistt_hub')}
          />
        )}

        {activeView === 'leaderboard' && (
          <LeaderboardScreen
            playerProfile={playerProfile}
            leaderboardEntries={leaderboardEntries}
            onUpdateNickname={handleUpdateNickname}
            onPlayAdventure={handlePlayAdventure}
            onBackToSelection={() => navigateView('adventures')}
          />
        )}

        {/* PRESERVED: Multi-Destination Platform & Classic Rishikesh Journey */}
        {activeView === 'orbit' && (
          <OrbitHomeScreen
            destinations={DESTINATIONS}
            selectedDestinationId={selectedDestinationId}
            onSelectDestination={setSelectedDestinationId}
            onEnterDestination={handleEnterDestination}
            onOpenDiscovery={handleOpenDiscovery}
            onOpenSquadRoom={() => navigateView('squad')}
            onOpenClassicRishikesh={() => navigateToClassic(0)}
          />
        )}

        {activeView === 'discover' && (
          <SmartDiscoverScreen
            initialDestinationId={discoverDestinationFilter}
            savedExperienceIds={wishlistState.savedExperienceIds}
            onToggleSaveExperience={handleToggleSaveExperience}
            onOpenExperience={handleOpenExperience}
            onOpenDestination={handleEnterDestination}
          />
        )}

        {activeView === 'destination' && (
          <DestinationDetailScreen
            destination={activeDestination}
            savedDestinationIds={wishlistState.savedDestinationIds}
            savedExperienceIds={wishlistState.savedExperienceIds}
            onToggleSaveDestination={handleToggleSaveDestination}
            onToggleSaveExperience={handleToggleSaveExperience}
            onSelectDestination={setSelectedDestinationId}
            onOpenExperience={handleOpenExperience}
            onBackToOrbit={() => navigateView('orbit')}
            onOpenDiscoveryForDest={(destId) => handleOpenDiscovery(destId)}
            onOpenSquadRoom={() => navigateView('squad')}
            onLaunchClassicRishikesh3D={() => handleOpen3DTour('tapovan')}
            onLaunchClassicRishikeshPOV={() => navigateToClassic(4)}
          />
        )}

        {activeView === 'experience' && (
          <ExperienceDetailScreen
            experience={activeExperience}
            isSaved={wishlistState.savedExperienceIds.includes(activeExperience.id)}
            collections={wishlistState.collections}
            onToggleSave={handleToggleSaveExperience}
            onAddToCollection={handleToggleInCollection}
            onAddToPlanner={handleAddToPlanner}
            onOpenSquadRoom={() => navigateView('squad')}
            onOpenExperience={handleOpenExperience}
            onOpenDestination={handleEnterDestination}
            onBackToDiscover={() => navigateView('discover')}
            onLaunchPOV={() => navigateToClassic(4)}
            onOpenBookingHandoff={(exp, ctx) =>
              setHandoffContext({
                experience: exp,
                travelerAge: ctx?.travelerAge || 22,
                hasGuardian: Boolean(ctx?.hasGuardian),
              })
            }
          />
        )}

        {activeView === 'wishlist' && (
          <WishlistScreen
            wishlistState={wishlistState}
            onToggleSaveExperience={handleToggleSaveExperience}
            onToggleSaveDestination={handleToggleSaveDestination}
            onCreateCollection={handleCreateCollection}
            onDeleteCollection={handleDeleteCollection}
            onToggleInCollection={handleToggleInCollection}
            onToggleCompare={handleToggleCompare}
            onOpenExperience={handleOpenExperience}
            onOpenDestination={handleEnterDestination}
            onOpenDiscovery={() => handleOpenDiscovery('all')}
          />
        )}

        {activeView === 'squad' && (
          <SquadDecisionRoomScreen
            squadState={squadRoomState}
            onChangeSquadState={setSquadRoomState}
            onOpenDestination={handleEnterDestination}
            onOpenExperience={handleOpenExperience}
            onAddExperienceToPlanner={handleAddToPlanner}
          />
        )}

        {activeView === 'planner' && (
          <TripPlannerScreen
            itineraryState={itineraryState}
            onChangeItinerary={setItineraryState}
            savedExperienceIds={wishlistState.savedExperienceIds}
            onOpenExperience={handleOpenExperience}
          />
        )}

        {activeView === 'classic' && (
          <>
            {screenIndex === 0 && (
              <DiscoverScreen
                selectedActivity={selectedActivity}
                onSelectActivity={setSelectedActivity}
                selectedPersonality={selectedPersonality}
                onSelectPersonality={setSelectedPersonality}
                onExplore={() => navigateToClassic(1)}
                onPlay3DGame={() => navigateToClassic(3)}
              />
            )}

            {screenIndex === 1 && (
              <QuizScreen
                quizAnswers={quizAnswers}
                onUpdateAnswer={handleUpdateQuizAnswer}
                adventureProfile={adventureProfile}
                quizCompleted={quizCompleted}
                onCompleteQuiz={handleCompleteQuiz}
                onContinueToImmersive={() => navigateToClassic(2)}
              />
            )}

            {screenIndex === 2 && (
              <ImmersiveScreen onOpen3DMap={() => navigateToClassic(3)} />
            )}

            {screenIndex === 3 && (
              <Map3DScreen
                playerProfile={playerProfile}
                onExploreHotspot={handleExploreHotspot}
                onPlayMiniGame={(gameId, spotId) => handlePlayAdventure(gameId, 'tour3d', spotId)}
                onOpenVibeQuiz={() => navigateView('adventure_quiz')}
                onOpenLeaderboard={() => navigateView('leaderboard')}
                onTreasureProgress={(count) => setTreasureCount(count)}
                onUnlockTreasureBadge={handleUnlockTreasureBadge}
              />
            )}

            {screenIndex === 4 && (
              <FeelAdventureScreen onProceedToSquad={() => navigateToClassic(5)} />
            )}

            {screenIndex === 5 && (
              <SquadScreen
                groupName={groupName}
                onChangeGroupName={setGroupName}
                members={members}
                onAddMember={handleAddMember}
                onRemoveMember={handleRemoveMember}
                squadActivities={squadActivities}
                onToggleSquadActivity={handleToggleSquadActivity}
                onProceedToConfidence={() => navigateToClassic(6)}
              />
            )}

            {screenIndex === 6 && (
              <ConfidenceScreen onProceedToCelebrate={() => navigateToClassic(7)} />
            )}

            {screenIndex === 7 && (
              <CelebrateScreen
                selectedActivity={selectedActivity}
                groupName={groupName}
                members={members}
                adventureProfile={adventureProfile}
                squadActivities={squadActivities}
              />
            )}
          </>
        )}
        </Suspense>
      </main>

      {activeView === 'classic' && (
        <JourneyFooter
          currentIndex={screenIndex}
          onPrev={() => navigateToClassic(screenIndex - 1)}
          onNext={() => navigateToClassic(screenIndex + 1)}
        />
      )}

      {handoffContext && (
        <BookingHandoffModal
          experience={handoffContext.experience}
          initialTravelerAge={handoffContext.travelerAge}
          initialHasGuardian={handoffContext.hasGuardian}
          squadMemberCount={squadRoomState.members.length}
          onClose={() => setHandoffContext(null)}
        />
      )}
    </div>
  );
}
