import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MessageCircle, AlertCircle } from 'lucide-react';
import { VILLAGES, VILLAGE_BY_ID, getNextVillageId } from './data/villages';
import {
  buildVillageChecklist,
  evaluateScenario,
  getNextPendingScenario,
  getVillageReadiness,
} from './engine/scenarioEngine';
import {
  clearSaveState,
  createFreshSave,
  createInitialVillageProgress,
  loadSaveState,
  persistSaveState,
} from './engine/storage';
import { playSound } from './engine/audio';
import type {
  AppScreen,
  BadgeId,
  RepairOption,
  SaveState,
  ScenarioEvaluation,
  VillageId,
} from './types/game';
import { PhaserCanvas, type PhaserCanvasHandle } from './game/PhaserCanvas';
import type { VillageSceneSnapshot } from './game/VillageScene';
import { TitleScreen } from './components/TitleScreen';
import { OpeningStory } from './components/OpeningStory';
import { TopHud } from './components/TopHud';
import { ChecklistPanel } from './components/ChecklistPanel';
import { BuildingInspector } from './components/BuildingInspector';
import { BiwiHintDrawer } from './components/BiwiHintDrawer';
import { AttackPathPanel } from './components/AttackPathPanel';
import { ReadyConfirmModal } from './components/ReadyConfirmModal';
import { VillageVictoryModal } from './components/VillageVictoryModal';
import { VillageSelectModal } from './components/VillageSelectModal';
import { CampaignRecap } from './components/CampaignRecap';
import { SettingsModal } from './components/SettingsModal';
import { ResetConfirmModal } from './components/ResetConfirmModal';
import { HowItWorksPage } from './components/HowItWorksPage';
import { KratosPortrait } from './components/Characters';

export default function App() {
  const initialLoad = useMemo(() => loadSaveState(VILLAGES), []);
  const [save, setSave] = useState<SaveState>(initialLoad.save);
  const [recoveredMessage, setRecoveredMessage] = useState<string | null>(
    initialLoad.recoveredFromError ? initialLoad.message ?? null : null
  );

  const [screen, setScreen] = useState<AppScreen>('title');
  const [previousScreen, setPreviousScreen] = useState<AppScreen>('title');

  const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(null);
  const [showReadyConfirm, setShowReadyConfirm] = useState(false);
  const [showVillageSelect, setShowVillageSelect] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showVictoryModal, setShowVictoryModal] = useState(false);
  const [newlyEarnedBadges, setNewlyEarnedBadges] = useState<BadgeId[]>([]);
  const [toast, setToast] = useState<{ title: string; text: string; tone: 'teal' | 'purple' | 'amber' } | null>(null);

  // Live attack animation state
  const [attackRunning, setAttackRunning] = useState(false);
  const [liveEval, setLiveEval] = useState<ScenarioEvaluation | null>(null);
  const [liveStepIndex, setLiveStepIndex] = useState(-1);
  const [liveOutcomeView, setLiveOutcomeView] = useState<'idle' | 'breached' | 'blocked' | 'running'>('idle');
  const [displayedScenarioId, setDisplayedScenarioId] = useState<string | null>(null);

  const saveRef = useRef<SaveState>(save);
  saveRef.current = save;

  const phaserRef = useRef<PhaserCanvasHandle | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Persist save state automatically to localStorage & sync light/dark theme attribute
  useEffect(() => {
    persistSaveState(save);
  }, [save]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', save.settings.theme);
  }, [save.settings.theme]);

  const showToast = useCallback(
    (title: string, text: string, tone: 'teal' | 'purple' | 'amber' = 'teal', ms = 4200) => {
      setToast({ title, text, tone });
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => setToast(null), ms);
    },
    []
  );

  const currentVillage = VILLAGE_BY_ID[save.currentVillageId] ?? VILLAGES[0];
  const currentProgress = save.villages[currentVillage.id];

  const nextPendingScenario = useMemo(
    () => getNextPendingScenario(currentVillage, currentProgress),
    [currentVillage, currentProgress]
  );

  // Determine which scenario is focused in the Attack Path panel
  const activeScenario = useMemo(() => {
    if (displayedScenarioId) {
      const found = currentVillage.scenarios.find((s) => s.id === displayedScenarioId);
      if (found) return found;
    }
    return nextPendingScenario;
  }, [currentVillage, displayedScenarioId, nextPendingScenario]);

  const checklistItems = useMemo(
    () => buildVillageChecklist(currentVillage, currentProgress),
    [currentVillage, currentProgress]
  );

  const readiness = useMemo(
    () => getVillageReadiness(currentVillage, currentProgress),
    [currentVillage, currentProgress]
  );

  const securedVillagesCount = useMemo(
    () => VILLAGES.filter((v) => save.villages[v.id].secured).length,
    [save.villages]
  );

  const hasSavedProgress = useMemo(
    () =>
      save.openingSeen ||
      save.totalAttempts > 0 ||
      save.unlockedVillageIds.length > 1 ||
      save.villages.patchwork.inspectedBuildingIds.length > 0,
    [save]
  );

  const selectedBuilding = useMemo(
    () => currentVillage.buildings.find((b) => b.id === selectedBuildingId) ?? null,
    [currentVillage, selectedBuildingId]
  );

  const activeEvaluation: ScenarioEvaluation | null = useMemo(() => {
    if (liveEval && liveEval.scenarioId === activeScenario.id) return liveEval;
    return currentProgress.lastResultByScenario[activeScenario.id] ?? null;
  }, [liveEval, currentProgress.lastResultByScenario, activeScenario.id]);

  // Build snapshot pushed cleanly into Phaser VillageScene
  const sceneSnapshot: VillageSceneSnapshot = useMemo(() => {
    const buildings = currentVillage.buildings.map((b) => {
      const inspected = currentProgress.inspectedBuildingIds.includes(b.id);
      const bChecks = b.settingsMeta.map(
        (m) => currentProgress.settings[m.key] === m.safeValue
      );
      const allSafe = bChecks.every(Boolean);
      const status: 'protected' | 'attention' | 'unknown' = !inspected
        ? 'unknown'
        : allSafe
        ? 'protected'
        : 'attention';
      return {
        id: b.id,
        role: b.role,
        name: b.name,
        x: b.x,
        y: b.y,
        status,
        inspected,
      };
    });

    return {
      village: currentVillage,
      buildings,
      selectedBuildingId,
      attackActive: attackRunning,
      attackTargetBuildingId: attackRunning ? activeScenario.targetBuildingId : null,
      attackOutcome: liveOutcomeView,
      secured: currentProgress.secured,
      reducedMotion: save.settings.reducedMotion,
      theme: save.settings.theme,
    };
  }, [
    currentVillage,
    currentProgress,
    selectedBuildingId,
    attackRunning,
    activeScenario.targetBuildingId,
    liveOutcomeView,
    save.settings.reducedMotion,
    save.settings.theme,
  ]);

  const handleSelectBuilding = useCallback(
    (buildingId: string) => {
      playSound('inspect', save.settings.soundEnabled);
      setSelectedBuildingId(buildingId);
      setSave((prev) => {
        const vProg = prev.villages[currentVillage.id];
        if (vProg.inspectedBuildingIds.includes(buildingId)) return prev;
        return {
          ...prev,
          villages: {
            ...prev.villages,
            [currentVillage.id]: {
              ...vProg,
              inspectedBuildingIds: [...vProg.inspectedBuildingIds, buildingId],
            },
          },
        };
      });
    },
    [currentVillage.id, save.settings.soundEnabled]
  );

  const handleVillagerClick = useCallback(
    (name: string, line: string) => {
      playSound('click', save.settings.soundEnabled);
      showToast(name, `“${line}”`, 'amber', 3600);
    },
    [save.settings.soundEnabled, showToast]
  );

  const handleApplyRepair = useCallback(
    (repair: RepairOption) => {
      const vProg = save.villages[currentVillage.id];
      if (vProg.purchasedRepairs.includes(repair.id) || vProg.resources < repair.cost) return;

      playSound(repair.kind === 'cosmetic' ? 'cosmetic' : 'repair', save.settings.soundEnabled);

      setSave((prev) => {
        const vp = prev.villages[currentVillage.id];
        if (vp.purchasedRepairs.includes(repair.id) || vp.resources < repair.cost) return prev;
        return {
          ...prev,
          villages: {
            ...prev.villages,
            [currentVillage.id]: {
              ...vp,
              settings: { ...vp.settings, ...repair.changes },
              purchasedRepairs: [...vp.purchasedRepairs, repair.id],
              resources: vp.resources - repair.cost,
              latestKratosReaction: repair.kratosReaction ?? vp.latestKratosReaction,
              usedCosmeticUpgrade: vp.usedCosmeticUpgrade || repair.kind === 'cosmetic',
            },
          },
        };
      });

      showToast(
        repair.kind === 'cosmetic' ? 'Decoration Added' : 'Security Repair Applied',
        repair.biwiNote,
        repair.kind === 'cosmetic' ? 'amber' : 'teal',
        4600
      );
    },
    [currentVillage.id, save.settings.soundEnabled, save.villages, showToast]
  );

  const handleRefundCosmetic = useCallback(
    (repair: RepairOption) => {
      if (repair.kind !== 'cosmetic') return;
      playSound('click', save.settings.soundEnabled);
      setSave((prev) => {
        const vp = prev.villages[currentVillage.id];
        if (!vp.purchasedRepairs.includes(repair.id)) return prev;
        return {
          ...prev,
          villages: {
            ...prev.villages,
            [currentVillage.id]: {
              ...vp,
              purchasedRepairs: vp.purchasedRepairs.filter((id) => id !== repair.id),
              resources: vp.resources + repair.cost,
              latestKratosReaction: null,
            },
          },
        };
      });
      showToast('Points Reclaimed', `Reclaimed ${repair.cost} pts from ${repair.title}.`, 'teal');
    },
    [currentVillage.id, save.settings.soundEnabled]
  );

  const handleRevealHint = useCallback(() => {
    playSound('hint', save.settings.soundEnabled);
    setSave((prev) => {
      const vp = prev.villages[currentVillage.id];
      const currentLevel = vp.hintLevelByScenario[activeScenario.id] ?? 0;
      if (currentLevel >= 3) return prev;
      return {
        ...prev,
        villages: {
          ...prev.villages,
          [currentVillage.id]: {
            ...vp,
            hintLevelByScenario: {
              ...vp.hintLevelByScenario,
              [activeScenario.id]: currentLevel + 1,
            },
          },
        },
      };
    });
  }, [activeScenario.id, currentVillage.id, save.settings.soundEnabled]);

  const finishAttackEvaluation = useCallback(
    (evaluation: ScenarioEvaluation, scenarioId: string) => {
      const targetScenario = currentVillage.scenarios.find((s) => s.id === scenarioId);
      if (!targetScenario) return;

      const prev = saveRef.current;
      const vp = prev.villages[currentVillage.id];
      const prevAttempts = (vp.attemptsByScenario[scenarioId] ?? 0) + 1;
      const alreadyStopped = vp.stoppedScenarioIds.includes(scenarioId);
      const stoppedIds =
        evaluation.outcome === 'blocked' && !alreadyStopped
          ? [...vp.stoppedScenarioIds, scenarioId]
          : vp.stoppedScenarioIds;

      const allStopped = currentVillage.scenarios.every((s) => stoppedIds.includes(s.id));
      const justSecured = allStopped && !vp.secured;
      const nextBonus =
        evaluation.outcome === 'blocked' && !alreadyStopped
          ? targetScenario.defenseBonus ?? 0
          : 0;

      // Badges calculation (computed synchronously so Victory modal shows every earned badge)
      const earnedNow: BadgeId[] = [];
      const badgeSet = new Set<BadgeId>(prev.earnedBadges);
      const award = (id: BadgeId) => {
        if (!badgeSet.has(id)) {
          badgeSet.add(id);
          earnedNow.push(id);
        }
      };

      if (vp.inspectedBuildingIds.length === currentVillage.buildings.length) {
        award('eagleEye');
      }
      if (evaluation.outcome === 'blocked') {
        if (prevAttempts === 1) award('firstTryShield');
        if (!vp.usedCosmeticUpgrade) award('substanceOverSparkle');
      }

      const nextUnlockedIds = [...prev.unlockedVillageIds];
      if (allStopped) {
        award(currentVillage.badgeId);
        const nextVillageId = getNextVillageId(currentVillage.id);
        if (nextVillageId && !nextUnlockedIds.includes(nextVillageId)) {
          nextUnlockedIds.push(nextVillageId);
        }
      }

      const allVillageBadges = Array.from(
        new Set<BadgeId>([...(vp.earnedBadgesInVillage ?? []), ...earnedNow])
      );

      const updatedVillages = {
        ...prev.villages,
        [currentVillage.id]: {
          ...vp,
          resources: vp.resources + nextBonus,
          stoppedScenarioIds: stoppedIds,
          attemptsByScenario: {
            ...vp.attemptsByScenario,
            [scenarioId]: prevAttempts,
          },
          lastResultByScenario: {
            ...vp.lastResultByScenario,
            [scenarioId]: evaluation,
          },
          latestKratosReaction: null,
          secured: vp.secured || allStopped,
          earnedBadgesInVillage: allVillageBadges,
        },
      };

      const allCampaignSecured = VILLAGES.every((v) => updatedVillages[v.id].secured);
      if (allCampaignSecured) {
        award('villageGuardian');
      }

      const finalVillageBadges = Array.from(
        new Set<BadgeId>([...allVillageBadges, ...earnedNow])
      );
      updatedVillages[currentVillage.id].earnedBadgesInVillage = finalVillageBadges;

      const nextSave: SaveState = {
        ...prev,
        unlockedVillageIds: nextUnlockedIds,
        villages: updatedVillages,
        earnedBadges: Array.from(badgeSet),
        totalScenariosStopped:
          prev.totalScenariosStopped +
          (evaluation.outcome === 'blocked' && !alreadyStopped ? 1 : 0),
        totalAttempts: prev.totalAttempts + 1,
        campaignCompleted: prev.campaignCompleted || allCampaignSecured,
      };

      saveRef.current = nextSave;
      setSave(nextSave);
      setAttackRunning(false);
      setLiveOutcomeView(evaluation.outcome);

      if (evaluation.outcome === 'blocked') {
        playSound(justSecured ? 'victory' : 'blocked', nextSave.settings.soundEnabled);
        if (justSecured) {
          phaserRef.current?.triggerCelebrationConfetti();
          setNewlyEarnedBadges(finalVillageBadges);
          window.setTimeout(() => {
            playSound('kratosExit', nextSave.settings.soundEnabled);
            setShowVictoryModal(true);
          }, nextSave.settings.reducedMotion ? 120 : 650);
        } else {
          showToast(
            'Scenario Blocked!',
            `${targetScenario.title} held firm. Ready for the next scenario!`,
            'teal',
            4500
          );
        }
      } else {
        playSound('breach', nextSave.settings.soundEnabled);
        showToast(
          'Weakness Exposed!',
          'Check the Attack Path & Replay panel below to see which rule let Kratos through.',
          'purple',
          5000
        );
      }
    },
    [currentVillage, showToast]
  );

  // Trigger deterministic attack animation strictly after user presses Ready for Attack
  const launchAttack = useCallback(
    (scenarioToRun = activeScenario) => {
      setShowReadyConfirm(false);
      setDisplayedScenarioId(scenarioToRun.id);

      // Pure deterministic evaluation against current village state
      const evaluation = evaluateScenario(currentVillage, scenarioToRun, currentProgress);
      setLiveEval(evaluation);
      setAttackRunning(true);
      setLiveOutcomeView('running');
      setLiveStepIndex(0);
      playSound('attackStart', save.settings.soundEnabled);

      const firstTarget =
        evaluation.events[1]?.buildingId ?? scenarioToRun.targetBuildingId;
      phaserRef.current?.triggerAttackBeam(firstTarget, 'running');

      const stepMs = save.settings.reducedMotion ? 150 : 620;
      let idx = 0;

      const advance = () => {
        idx += 1;
        if (idx < evaluation.events.length) {
          setLiveStepIndex(idx);
          const ev = evaluation.events[idx];
          playSound('stepTick', save.settings.soundEnabled);
          if (ev.buildingId) {
            phaserRef.current?.triggerAttackBeam(
              ev.buildingId,
              ev.status === 'blocked'
                ? 'blocked'
                : ev.status === 'breached'
                ? 'breached'
                : 'running'
            );
          }
          window.setTimeout(advance, stepMs);
        } else {
          finishAttackEvaluation(evaluation, scenarioToRun.id);
        }
      };

      window.setTimeout(advance, stepMs);
    },
    [
      activeScenario,
      currentVillage,
      currentProgress,
      save.settings.reducedMotion,
      save.settings.soundEnabled,
      finishAttackEvaluation,
    ]
  );

  // Jump into a village cleanly
  const enterVillage = useCallback(
    (villageId: VillageId) => {
      playSound('click', save.settings.soundEnabled);
      const village = VILLAGE_BY_ID[villageId];
      const prog = save.villages[villageId];
      const pending = getNextPendingScenario(village, prog);

      setSave((prev) => ({
        ...prev,
        currentVillageId: villageId,
        villages: {
          ...prev.villages,
          [villageId]: {
            ...prev.villages[villageId],
            introSeen: true,
          },
        },
      }));
      setSelectedBuildingId(null);
      setDisplayedScenarioId(pending.id);
      setLiveEval(null);
      setLiveStepIndex(-1);
      setLiveOutcomeView('idle');
      setShowVillageSelect(false);
      setShowVictoryModal(false);
      setScreen('village');
    },
    [save.settings.soundEnabled, save.villages]
  );

  // Replay a village from its fresh damaged state (keeps overall campaign unlocks & badges)
  const replayVillage = useCallback(
    (villageId: VillageId) => {
      playSound('click', save.settings.soundEnabled);
      const village = VILLAGE_BY_ID[villageId];
      setSave((prev) => ({
        ...prev,
        currentVillageId: villageId,
        villages: {
          ...prev.villages,
          [villageId]: {
            ...createInitialVillageProgress(village),
            introSeen: true,
          },
        },
      }));
      setSelectedBuildingId(null);
      setDisplayedScenarioId(village.scenarios[0].id);
      setLiveEval(null);
      setLiveStepIndex(-1);
      setLiveOutcomeView('idle');
      setShowVictoryModal(false);
      setShowVillageSelect(false);
      setScreen('village');
      showToast(`Replaying ${village.name}`, 'Village reset to its starting state so you can try again!', 'amber');
    },
    [save.settings.soundEnabled, showToast]
  );

  const handleStartNewGame = () => {
    playSound('click', save.settings.soundEnabled);
    clearSaveState();
    const fresh = createFreshSave(VILLAGES);
    fresh.settings = save.settings;
    setSave(fresh);
    setSelectedBuildingId(null);
    setLiveEval(null);
    setDisplayedScenarioId(null);
    setShowVictoryModal(false);
    setScreen('opening');
  };

  const handleFinishOpening = () => {
    playSound('click', save.settings.soundEnabled);
    setSave((prev) => ({ ...prev, openingSeen: true }));
    enterVillage('patchwork');
  };

  const handleResetConfirmed = () => {
    playSound('click', save.settings.soundEnabled);
    clearSaveState();
    const fresh = createFreshSave(VILLAGES);
    setSave(fresh);
    setShowResetConfirm(false);
    setShowSettings(false);
    setShowVictoryModal(false);
    setShowVillageSelect(false);
    setSelectedBuildingId(null);
    setLiveEval(null);
    setDisplayedScenarioId(null);
    setScreen('title');
    showToast('Demo Reset', 'Saved progress cleared. Ready for a fresh presentation run!', 'teal');
  };

  const openHowItWorks = () => {
    setPreviousScreen(screen);
    setScreen('howItWorks');
  };

  const toggleSound = () => {
    setSave((prev) => ({
      ...prev,
      settings: { ...prev.settings, soundEnabled: !prev.settings.soundEnabled },
    }));
  };

  const toggleReducedMotion = () => {
    setSave((prev) => ({
      ...prev,
      settings: { ...prev.settings, reducedMotion: !prev.settings.reducedMotion },
    }));
  };

  const toggleTheme = () => {
    playSound('click', save.settings.soundEnabled);
    setSave((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  };

  // Escape closes modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (showResetConfirm) setShowResetConfirm(false);
      else if (showSettings) setShowSettings(false);
      else if (showReadyConfirm) setShowReadyConfirm(false);
      else if (showVillageSelect) setShowVillageSelect(false);
      else if (showVictoryModal) setShowVictoryModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showResetConfirm, showSettings, showReadyConfirm, showVillageSelect, showVictoryModal]);

  const nextVillageId = getNextVillageId(currentVillage.id);
  const nextVillageName = nextVillageId ? VILLAGE_BY_ID[nextVillageId].name : null;

  return (
    <div className="app-shell">
      {screen === 'title' && (
        <TitleScreen
          hasSavedProgress={hasSavedProgress}
          securedCount={securedVillagesCount}
          totalVillages={VILLAGES.length}
          soundEnabled={save.settings.soundEnabled}
          theme={save.settings.theme}
          recoveredMessage={recoveredMessage}
          onStartNew={handleStartNewGame}
          onContinue={() => enterVillage(save.currentVillageId)}
          onOpenVillageSelect={() => setShowVillageSelect(true)}
          onOpenHowItWorks={openHowItWorks}
          onToggleSound={toggleSound}
          onToggleTheme={toggleTheme}
          onDismissRecovered={() => setRecoveredMessage(null)}
        />
      )}

      {screen === 'opening' && <OpeningStory onFinish={handleFinishOpening} />}

      {screen === 'howItWorks' && (
        <HowItWorksPage onBack={() => setScreen(previousScreen === 'howItWorks' ? 'title' : previousScreen)} />
      )}

      {screen === 'recap' && (
        <CampaignRecap
          villages={VILLAGES}
          save={save}
          onReplayVillage={replayVillage}
          onOpenVillageSelect={() => setShowVillageSelect(true)}
          onOpenReset={() => setShowResetConfirm(true)}
          onOpenHowItWorks={openHowItWorks}
        />
      )}

      {screen === 'village' && (
        <div className="village-workspace">
          <TopHud
            village={currentVillage}
            progress={currentProgress}
            readinessLabel={readiness.readinessLabel}
            securedVillagesCount={securedVillagesCount}
            totalVillages={VILLAGES.length}
            badgeCount={save.earnedBadges.length}
            soundEnabled={save.settings.soundEnabled}
            theme={save.settings.theme}
            onReadyForAttack={() => {
              setDisplayedScenarioId(nextPendingScenario.id);
              setShowReadyConfirm(true);
            }}
            onOpenVillageSelect={() => setShowVillageSelect(true)}
            onOpenHowItWorks={openHowItWorks}
            onOpenSettings={() => setShowSettings(true)}
            onToggleSound={toggleSound}
            onToggleTheme={toggleTheme}
            onGoHome={() => setScreen('title')}
            onViewVictory={() => {
              const villageBadges =
                currentProgress.earnedBadgesInVillage?.length > 0
                  ? currentProgress.earnedBadgesInVillage
                  : save.earnedBadges.filter((b) => b === currentVillage.badgeId);
              setNewlyEarnedBadges(villageBadges);
              setShowVictoryModal(true);
            }}
            attackRunning={attackRunning}
          />

          <div className="scenario-tabs-bar" role="tablist" aria-label="Village scenarios">
            <span className="st-bar-label">Village Scenarios:</span>
            {currentVillage.scenarios.map((sc) => {
              const stopped = currentProgress.stoppedScenarioIds.includes(sc.id);
              const isSelected = activeScenario.id === sc.id;
              return (
                <button
                  key={sc.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`scenario-tab ${isSelected ? 'active' : ''} ${
                    stopped ? 'stopped' : ''
                  }`}
                  onClick={() => {
                    setDisplayedScenarioId(sc.id);
                    setLiveEval(null);
                  }}
                >
                  <span className={`dot ${stopped ? 'dot-teal' : 'dot-coral'}`} />
                  {sc.order}. {sc.title} {stopped ? '(Stopped)' : ''}
                </button>
              );
            })}
            <span className="st-bar-hint">
              {currentVillage.themeTopic}
            </span>
          </div>

          {currentProgress.latestKratosReaction && !currentProgress.secured && (
            <div className="kratos-reaction-strip" role="status">
              <KratosPortrait size={40} mood="angry" />
              <span>
                <strong>Kratos noticed your repair:</strong> “{currentProgress.latestKratosReaction}”
              </span>
            </div>
          )}

          {/* Main 2-column desktop-first layout */}
          <main className="village-main-grid">
            <div className="village-left-col">
              <div className="map-frame">
                <PhaserCanvas
                  ref={phaserRef}
                  snapshot={sceneSnapshot}
                  onSelectBuilding={handleSelectBuilding}
                  onVillagerClick={handleVillagerClick}
                />
                {attackRunning && (
                  <div className="live-attack-banner" role="status">
                    <AlertCircle size={17} />
                    <span>
                      Kratos is testing <strong>{activeScenario.title}</strong>… Step{' '}
                      {Math.max(1, liveStepIndex + 1)} of {liveEval?.events.length ?? 1}
                    </span>
                  </div>
                )}
              </div>

              <BiwiHintDrawer
                scenario={activeScenario}
                hintLevel={currentProgress.hintLevelByScenario[activeScenario.id] ?? 0}
                latestNote={activeEvaluation?.biwiNote ?? null}
                onRevealNextHint={handleRevealHint}
                secured={currentProgress.secured}
              />

              <AttackPathPanel
                village={currentVillage}
                scenario={activeScenario}
                evaluation={activeEvaluation}
                isLiveAttack={attackRunning}
                liveStepIndex={liveStepIndex}
                reducedMotion={save.settings.reducedMotion}
                onSelectBuilding={handleSelectBuilding}
                onRetestAttack={() => launchAttack(activeScenario)}
                canRetest={true}
              />
            </div>

            <aside className="village-right-col">
              <BuildingInspector
                building={selectedBuilding}
                progress={currentProgress}
                scenarios={currentVillage.scenarios}
                onClose={() => setSelectedBuildingId(null)}
                onApplyRepair={handleApplyRepair}
                onRefundCosmetic={handleRefundCosmetic}
              />
              <ChecklistPanel
                items={checklistItems}
                introText={currentVillage.checklistIntro}
                selectedBuildingId={selectedBuildingId}
                onSelectBuilding={handleSelectBuilding}
              />
            </aside>
          </main>
        </div>
      )}

      {/* Modals */}
      {showReadyConfirm && (
        <ReadyConfirmModal
          village={currentVillage}
          scenario={nextPendingScenario}
          protectedCount={readiness.protectedCount}
          attentionCount={readiness.attentionCount}
          unknownCount={readiness.unknownCount}
          onConfirm={() => launchAttack(nextPendingScenario)}
          onCancel={() => setShowReadyConfirm(false)}
        />
      )}

      {showVillageSelect && (
        <VillageSelectModal
          villages={VILLAGES}
          save={save}
          onSelectVillage={enterVillage}
          onOpenRecap={() => {
            setShowVillageSelect(false);
            setScreen('recap');
          }}
          onClose={() => setShowVillageSelect(false)}
        />
      )}

      {showVictoryModal && (
        <VillageVictoryModal
          village={currentVillage}
          nextVillageName={nextVillageName}
          newlyEarnedBadges={newlyEarnedBadges}
          isCampaignComplete={save.campaignCompleted}
          onContinueNext={() => {
            if (nextVillageId) enterVillage(nextVillageId);
          }}
          onReplayVillage={() => replayVillage(currentVillage.id)}
          onOpenRecap={() => {
            setShowVictoryModal(false);
            setScreen('recap');
          }}
          onClose={() => setShowVictoryModal(false)}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={save.settings}
          onToggleSound={toggleSound}
          onToggleReducedMotion={toggleReducedMotion}
          onToggleTheme={toggleTheme}
          onRequestReset={() => {
            setShowSettings(false);
            setShowResetConfirm(true);
          }}
          onClose={() => setShowSettings(false)}
        />
      )}

      {showResetConfirm && (
        <ResetConfirmModal
          onConfirm={handleResetConfirmed}
          onCancel={() => setShowResetConfirm(false)}
        />
      )}

      {toast && (
        <div className={`toast-popup toast-${toast.tone}`} role="status" aria-live="polite">
          <MessageCircle size={18} />
          <div>
            <strong>{toast.title}</strong>
            <span>{toast.text}</span>
          </div>
        </div>
      )}
    </div>
  );
}
