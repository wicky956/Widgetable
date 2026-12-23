import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  Sparkles,
  Users,
  Compass,
  User,
  Plus,
  PenTool,
  HeartPulse,
  Palette,
} from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OnboardingModal } from './components/OnboardingModal';
import { PhonePreview } from './components/PhonePreview';
import { TodayHub } from './components/TodayHub';
import { HomeHub } from './components/HomeHub';
import { PetsView } from './components/PetsView';
import { GardenView } from './components/GardenView';
import { SocialView } from './components/SocialView';
import { WellbeingView } from './components/WellbeingView';
import { ThemesView } from './components/ThemesView';
import { ProfileView } from './components/ProfileView';
import { WidgetCustomizer } from './components/WidgetCustomizer';
import { PinItModal } from './components/PinItModal';
import { SleepModal } from './components/SleepModal';
import { MoodJarModal } from './components/MoodJarModal';
import { TrackerModal } from './components/TrackerModal';
import { createInitialSeedState } from './data/seedData';
import {
  auth,
  signInWithGoogle,
  signOutAccount,
  syncMomentToFirestore,
  syncPinToFirestore,
  syncUserProfileToFirestore,
  testConnection,
} from './lib/firebase';
import {
  applyPetCare,
  applyPlantCare,
  buildDailyGiftReward,
  generateWidgetableCode,
} from './utils/widgetMath';
import type {
  AppStateSnapshot,
  DistanceUnit,
  FriendProfile,
  MoodType,
  NavTab,
  PetCareAction,
  PetFurniture,
  PetOutfit,
  PinItem,
  PlantCareItem,
  PlantSpecies,
  WallpaperTheme,
  WidgetKind,
  WidgetPlacement,
} from './types';

const STORAGE_KEY = 'widgetable_app_state_v1';
const UNIT_STORAGE_KEY = 'widgetable_distance_unit_v1';

function loadInitialState(): AppStateSnapshot {
  const autostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const seed = createInitialSeedState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppStateSnapshot;
      if (parsed && parsed.user && Array.isArray(parsed.friends)) {
        const merged: AppStateSnapshot = {
          ...seed,
          ...parsed,
          user: {
            ...seed.user,
            ...parsed.user,
            permissions: {
              ...seed.user.permissions,
              ...(parsed.user.permissions || {}),
            },
          },
        };
        return autostart ? { ...merged, hasCompletedOnboarding: true } : merged;
      }
    }
  } catch {
    // ignore corrupt storage
  }
  return autostart ? { ...seed, hasCompletedOnboarding: true } : seed;
}

function loadInitialUnit(): DistanceUnit {
  try {
    const saved = window.localStorage.getItem(UNIT_STORAGE_KEY);
    if (saved === 'km' || saved === 'mile' || saved === 'yard') return saved;
  } catch {
    // ignore
  }
  return 'km';
}

const DESKTOP_NAV: { id: NavTab; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'social', label: 'Friends' },
  { id: 'home', label: 'Explore' },
  { id: 'pets', label: 'Pets' },
  { id: 'garden', label: 'Garden' },
  { id: 'themes', label: 'Themes' },
  { id: 'profile', label: 'Me' },
];

export default function App() {
  const [state, setState] = useState<AppStateSnapshot>(loadInitialState);
  const [distanceUnit, setDistanceUnit] = useState<DistanceUnit>(loadInitialUnit);
  const [activeTab, setActiveTab] = useState<NavTab>('today');
  const [toast, setToast] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [editingWidget, setEditingWidget] = useState<WidgetPlacement | null>(null);
  const [customizerType, setCustomizerType] = useState<WidgetKind>('distance');
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [sleepModalOpen, setSleepModalOpen] = useState(false);
  const [moodJarModalOpen, setMoodJarModalOpen] = useState(false);
  const [trackerModalOpen, setTrackerModalOpen] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  // Persist to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage full or restricted
    }
  }, [state]);

  useEffect(() => {
    try {
      window.localStorage.setItem(UNIT_STORAGE_KEY, distanceUnit);
    } catch {
      // ignore
    }
  }, [distanceUnit]);

  // Firebase connectivity check & auth listener
  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        const code = generateWidgetableCode(fbUser.uid);
        setState((prev) => ({
          ...prev,
          hasCompletedOnboarding: true,
          user: {
            ...prev.user,
            uid: fbUser.uid,
            displayName: fbUser.displayName || prev.user.displayName || 'Friend',
            email: fbUser.email,
            photoURL: fbUser.photoURL,
            widgetableCode: code,
            isGuestPreview: false,
          },
        }));
      }
    });
    return () => unsub();
  }, []);

  const handleGoogleSignIn = async (trackingConsent = state.user.permissions.trackingConsent) => {
    setIsSigningIn(true);
    setAuthError(null);
    try {
      const fbUser = await signInWithGoogle();
      const code = generateWidgetableCode(fbUser.uid);
      const nextUser = {
        ...state.user,
        uid: fbUser.uid,
        displayName: fbUser.displayName || 'Friend',
        email: fbUser.email,
        photoURL: fbUser.photoURL,
        widgetableCode: code,
        isGuestPreview: false,
        permissions: {
          ...state.user.permissions,
          trackingConsent,
        },
      };
      setState((prev) => ({
        ...prev,
        hasCompletedOnboarding: true,
        user: nextUser,
      }));
      await syncUserProfileToFirestore(nextUser);
      showToast('Signed in with Google');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in was cancelled.';
      setAuthError(msg);
      showToast('Sign-in not completed');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleContinueGuest = (trackingConsent: boolean) => {
    setState((prev) => ({
      ...prev,
      hasCompletedOnboarding: true,
      user: {
        ...prev.user,
        isGuestPreview: true,
        permissions: { ...prev.user.permissions, trackingConsent },
      },
    }));
  };

  const handleSignOut = async () => {
    try {
      await signOutAccount();
      setState((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          uid: null,
          email: null,
          photoURL: null,
          isGuestPreview: true,
        },
      }));
      showToast('Signed out');
    } catch {
      showToast('Could not sign out right now');
    }
  };

  const handleSendMissYou = (friendId: string) => {
    setState((prev) => {
      const target = prev.friends.find((f) => f.id === friendId);
      if (target) {
        showToast(`Sent Miss You to ${target.name} (${target.missYouCount + 1})`);
      }
      return {
        ...prev,
        friends: prev.friends.map((f) =>
          f.id === friendId ? { ...f, missYouCount: f.missYouCount + 1 } : f
        ),
        messages: target
          ? [
              ...prev.messages,
              {
                id: `msg-${Date.now()}`,
                friendId,
                sender: 'me',
                text: `Sent a Miss You tap (#${target.missYouCount + 1})`,
                kind: 'miss-you',
                createdAt: Date.now(),
              },
            ]
          : prev.messages,
      };
    });
  };

  const handleUpdateStatus = (emoji: string, label: string, caption: string) => {
    setState((prev) => {
      const nextUser = {
        ...prev.user,
        statusEmoji: emoji,
        statusLabel: label,
        statusCaption: caption,
      };
      if (nextUser.uid) {
        void syncUserProfileToFirestore(nextUser);
      }
      return { ...prev, user: nextUser };
    });
    showToast(`Status updated: ${emoji} ${label}`);
  };

  const handleAddFriendByCode = (code: string, name: string) => {
    if (state.friends.some((f) => f.widgetableCode === code)) {
      return { ok: false, error: 'That friend code is already linked.' };
    }
    const cleanName = name || `Friend ${code.slice(0, 3)}`;
    const initials = cleanName
      .split(/\s+/)
      .map((s) => s[0]?.toUpperCase() || '')
      .join('')
      .slice(0, 2);
    setState((prev) => ({
      ...prev,
      friends: [
        ...prev.friends,
        {
          id: `friend-${Date.now()}`,
          name: cleanName,
          initials: initials || 'FR',
          widgetableCode: code,
          relationship: 'friend',
          avatarColor: '#90B49E',
          statusEmoji: '👋',
          statusLabel: 'Joined',
          statusCaption: 'Just linked widgets together!',
          statusUpdatedAt: Date.now(),
          lat: 37.3382,
          lon: -121.8863,
          cityLabel: 'San Jose',
          sleepHours: 7.2,
          sleepQuality: 84,
          missYouCount: 1,
          matchedThemeId: prev.user.activeThemeId,
          isOnline: true,
        },
      ],
    }));
    showToast(`Linked ${cleanName} (${code})`);
    return { ok: true };
  };

  const handleReserveSpot = (nickname: string): FriendProfile => {
    const clean = nickname.trim() || 'Bestie';
    const randomCode = generateWidgetableCode(`${clean}-${Date.now()}`);
    const newFriend: FriendProfile = {
      id: `wait-${Date.now()}`,
      name: clean,
      initials: clean.slice(0, 2).toUpperCase(),
      widgetableCode: randomCode,
      relationship: 'friend',
      avatarColor: '#E9DDFF',
      statusEmoji: '🍆',
      statusLabel: 'Invited',
      statusCaption: 'Waiting for them to join this spot!',
      statusUpdatedAt: Date.now(),
      lat: state.user.myLat,
      lon: state.user.myLon,
      cityLabel: 'Waiting...',
      sleepHours: 0,
      sleepQuality: 0,
      missYouCount: 0,
      matchedThemeId: state.user.activeThemeId,
      isOnline: false,
      isWaitingInvite: true,
      invitedAtMs: Date.now(),
      nudgesCount: 0,
    };
    setState((prev) => ({
      ...prev,
      friends: [...prev.friends, newFriend],
    }));
    showToast(`Reserved a spot for ${clean}`);
    return newFriend;
  };

  const handleRemoveFriend = (friendId: string) => {
    setState((prev) => ({
      ...prev,
      friends: prev.friends.filter((f) => f.id !== friendId),
    }));
    showToast('Removed friend spot');
  };

  const handleNudgeFriend = (friendId: string) => {
    setState((prev) => {
      const target = prev.friends.find((f) => f.id === friendId);
      if (target) {
        showToast(`Nudged ${target.name} to join!`);
      }
      return {
        ...prev,
        friends: prev.friends.map((f) =>
          f.id === friendId ? { ...f, nudgesCount: (f.nudgesCount || 0) + 1 } : f
        ),
      };
    });
  };

  const handlePetCare = (petId: string, action: PetCareAction) => {
    setState((prev) => ({
      ...prev,
      pets: prev.pets.map((p) =>
        p.id === petId ? applyPetCare(p, action, Date.now(), prev.user.displayName) : p
      ),
    }));
    const verb =
      action === 'feed'
        ? 'Fed'
        : action === 'bathe'
        ? 'Bathed'
        : action === 'play'
        ? 'Played with'
        : 'Rested';
    showToast(`${verb} your pet`);
  };

  const handleSpeedUpEgg = (petId: string, hours: number) => {
    setState((prev) => ({
      ...prev,
      pets: prev.pets.map((p) =>
        p.id === petId
          ? {
              ...p,
              hatchAtMs: Math.max(Date.now() - 1000, p.hatchAtMs - hours * 60 * 60 * 1000),
              updatedAt: Date.now(),
            }
          : p
      ),
    }));
    showToast(`Boosted egg hatch by ${hours}h!`);
  };

  const handleHatchNow = (petId: string, skipWithCoins: boolean) => {
    if (skipWithCoins && state.user.coins < 60) {
      showToast('Need 60 coins to skip the wait. Claim your daily gift!');
      return;
    }
    setState((prev) => ({
      ...prev,
      user: skipWithCoins ? { ...prev.user, coins: prev.user.coins - 60 } : prev.user,
      pets: prev.pets.map((p) =>
        p.id === petId
          ? {
              ...p,
              stage: 'baby',
              name: p.species === 'bunny' ? 'Clover' : 'Pip',
              hatchAtMs: Date.now(),
              lastCareNote: 'Just hatched together!',
              updatedAt: Date.now(),
            }
          : p
      ),
    }));
    showToast('Your egg hatched!');
  };

  const handleAdoptEgg = (coParentName: string) => {
    const newId = `egg-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      activePetId: newId,
      pets: [
        ...prev.pets,
        {
          id: newId,
          name: 'Meadow Egg',
          species: 'frog',
          stage: 'egg',
          eggType: 'meadow',
          hatchAtMs: Date.now() + 24 * 60 * 60 * 1000,
          coParentIds: ['chloe'],
          coParentName,
          hunger: 100,
          hygiene: 100,
          joy: 100,
          energy: 100,
          xp: 0,
          level: 1,
          outfit: 'none',
          furniture: ['rug'],
          lastCareNote: `Co-parented with ${coParentName}`,
          updatedAt: Date.now(),
        },
      ],
    }));
    showToast('Adopted a new 24h egg');
  };

  const handleClaimCoins = (amount: number, label: string) => {
    setState((prev) => ({
      ...prev,
      user: { ...prev.user, coins: prev.user.coins + amount },
    }));
    showToast(`${label} (+${amount} coins)`);
  };

  const handleSetOutfit = (petId: string, outfit: PetOutfit) => {
    setState((prev) => ({
      ...prev,
      pets: prev.pets.map((p) => (p.id === petId ? { ...p, outfit } : p)),
    }));
    showToast('Updated pet outfit');
  };

  const handleToggleFurniture = (petId: string, item: PetFurniture) => {
    setState((prev) => ({
      ...prev,
      pets: prev.pets.map((p) => {
        if (p.id !== petId) return p;
        const exists = p.furniture.includes(item);
        return {
          ...p,
          furniture: exists ? p.furniture.filter((x) => x !== item) : [...p.furniture, item],
        };
      }),
    }));
  };

  const handleCarePlant = (plantId: string, item: PlantCareItem) => {
    setState((prev) => ({
      ...prev,
      plants: prev.plants.map((pl) => (pl.id === plantId ? applyPlantCare(pl, item, Date.now()) : pl)),
    }));
    showToast(item === 'pest' ? 'Cleared pest from plant!' : `Gave plant ${item}`);
  };

  const handlePlantSeed = (name: string, species: PlantSpecies) => {
    setState((prev) => ({
      ...prev,
      plants: [
        {
          id: `plant-${Date.now()}`,
          name,
          species,
          hydration: 65,
          sunlight: 65,
          nutrient: 65,
          growthPct: 12,
          stage: 'seed',
          lastWateredAt: Date.now(),
        },
        ...prev.plants,
      ],
    }));
    showToast(`Planted ${name}`);
  };

  const handleLogMood = (
    mood: MoodType,
    emoji: string,
    label: string,
    color: string,
    note: string,
    tags?: string[],
    impacts?: string[]
  ) => {
    setState((prev) => ({
      ...prev,
      moods: [
        {
          id: `mood-${Date.now()}`,
          mood,
          emoji,
          label,
          note,
          tags,
          impacts,
          color,
          createdAt: Date.now(),
          authorName: prev.user.displayName,
        },
        ...prev.moods,
      ],
    }));
    showToast(`Added ${emoji} ${label} to Mood Jar`);
  };

  const handleAdjustTracker = (id: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      trackers: prev.trackers.map((t) => {
        if (t.id !== id) return t;
        const nextCount = Math.max(0, t.count + delta);
        const nextLogs = [
          { id: `log-${Date.now()}`, delta, timestamp: Date.now() },
          ...(t.logs || []),
        ].slice(0, 20);
        return {
          ...t,
          count: nextCount,
          streak: delta > 0 && t.count === 0 ? (t.streak || 0) + 1 : t.streak || 1,
          logs: nextLogs,
          updatedAt: Date.now(),
        };
      }),
    }));
  };

  const handleResetTracker = (id: string) => {
    setState((prev) => ({
      ...prev,
      trackers: prev.trackers.map((t) =>
        t.id === id ? { ...t, count: 0, logs: [], updatedAt: Date.now() } : t
      ),
    }));
    showToast('Reset tracker for today');
  };

  const handleAddTracker = (label: string, emoji: string, goal: number, accentHex = '#45B321') => {
    setState((prev) => ({
      ...prev,
      trackers: [
        ...prev.trackers,
        {
          id: `tr-${Date.now()}`,
          label,
          emoji,
          count: 0,
          goal,
          streak: 1,
          accentHex,
          logs: [],
          updatedAt: Date.now(),
        },
      ],
    }));
    showToast(`Added tracker: ${emoji} ${label}`);
  };

  const handleDeleteTracker = (id: string) => {
    setState((prev) => ({
      ...prev,
      trackers: prev.trackers.filter((t) => t.id !== id),
    }));
    showToast('Deleted tracker');
  };

  const handleUpdateSleep = (hours: number, bedtime?: string, goalHours?: number) => {
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        sleepHours: hours,
        ...(bedtime ? { bedtime } : {}),
        ...(goalHours ? { sleepGoalHours: goalHours } : {}),
      },
    }));
  };

  const handleAddPin = (pin: Omit<PinItem, 'id' | 'createdAt' | 'authorName'>) => {
    setState((prev) => {
      const nextPin: PinItem = {
        ...pin,
        id: `pin-${Date.now()}`,
        authorName: prev.user.displayName,
        createdAt: Date.now(),
      };
      if (prev.user.uid) {
        void syncPinToFirestore(pin.recipientId, pin.kind, pin.text, pin.emoji, pin.bgColor);
      }
      return {
        ...prev,
        pins: [nextPin, ...prev.pins],
      };
    });
    showToast(`Pinned to ${pin.recipientName}'s screen`);
  };

  const handlePostMoment = (caption: string, emoji: string) => {
    setState((prev) => {
      if (prev.user.uid) {
        void syncMomentToFirestore(prev.user.displayName, caption, emoji);
      }
      const initials = prev.user.displayName.slice(0, 2).toUpperCase() || 'ME';
      return {
        ...prev,
        moments: [
          {
            id: `mom-${Date.now()}`,
            authorName: prev.user.displayName,
            authorInitials: initials,
            authorColor: '#5B8A66',
            caption,
            emoji,
            likes: 1,
            likedByMe: true,
            comments: [],
            createdAt: Date.now(),
          },
          ...prev.moments,
        ],
      };
    });
    showToast('Shared daily moment');
  };

  const handleLikeMoment = (momentId: string) => {
    setState((prev) => ({
      ...prev,
      moments: prev.moments.map((m) =>
        m.id === momentId
          ? { ...m, likedByMe: !m.likedByMe, likes: m.likedByMe ? Math.max(0, m.likes - 1) : m.likes + 1 }
          : m
      ),
    }));
  };

  const handleCommentMoment = (momentId: string, text: string) => {
    setState((prev) => ({
      ...prev,
      moments: prev.moments.map((m) =>
        m.id === momentId
          ? {
              ...m,
              comments: [
                ...m.comments,
                {
                  id: `c-${Date.now()}`,
                  authorName: prev.user.displayName,
                  text,
                  createdAt: Date.now(),
                },
              ],
            }
          : m
      ),
    }));
  };

  const handleSendMessage = (
    friendId: string,
    text: string,
    kind: 'text' | 'co-parent-invite' = 'text'
  ) => {
    setState((prev) => ({
      ...prev,
      messages: [
        ...prev.messages,
        {
          id: `msg-${Date.now()}`,
          friendId,
          sender: 'me',
          text,
          kind,
          createdAt: Date.now(),
        },
      ],
    }));
    if (kind === 'co-parent-invite') {
      showToast('Co-parenting invite sent');
    } else {
      showToast('Message sent');
    }
  };

  const handleSaveWidget = (
    widget: Omit<WidgetPlacement, 'id' | 'createdAt'> & { id?: string }
  ) => {
    setState((prev) => {
      if (widget.id) {
        return {
          ...prev,
          widgets: prev.widgets.map((w) =>
            w.id === widget.id ? { ...w, ...widget, id: w.id } : w
          ),
        };
      }
      return {
        ...prev,
        widgets: [
          ...prev.widgets,
          { ...widget, id: `w-${Date.now()}`, createdAt: Date.now() },
        ],
      };
    });
    showToast(`Placed ${widget.title} on ${widget.targetScreen} screen`);
  };

  const handleClaimDailyGift = () => {
    const todayStr = new Date().toISOString().slice(0, 10);
    if (state.user.lastDailyGiftClaimDate === todayStr) return;
    const reward = buildDailyGiftReward(state.user.dayStreak + 1);
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        coins: prev.user.coins + reward.coins,
        dayStreak: prev.user.dayStreak + 1,
        lastDailyGiftClaimDate: todayStr,
      },
    }));
    showToast(reward.label);
  };

  const handleApplyTheme = (themeId: string) => {
    setState((prev) => ({
      ...prev,
      user: { ...prev.user, activeThemeId: themeId },
    }));
    showToast('Applied wallpaper theme');
  };

  const handleAddAiWallpaper = (wallpaper: WallpaperTheme) => {
    setState((prev) => ({
      ...prev,
      wallpapers: [wallpaper, ...prev.wallpapers],
      user: { ...prev.user, activeThemeId: wallpaper.id },
    }));
    showToast(`Created & applied "${wallpaper.title}"`);
  };

  const handleMatchFriendTheme = (friendId: string, themeId: string) => {
    setState((prev) => ({
      ...prev,
      friends: prev.friends.map((f) =>
        f.id === friendId ? { ...f, matchedThemeId: themeId } : f
      ),
    }));
    showToast('Synced matching theme');
  };

  const handleTogglePermission = (
    key:
      | 'trackingConsent'
      | 'locationAccess'
      | 'sleepDataAccess'
      | 'notificationsEnabled'
      | 'soundEnabled'
      | 'vibrationEnabled'
  ) => {
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        permissions: { ...prev.user.permissions, [key]: !prev.user.permissions[key] },
      },
    }));
  };

  const primaryActiveFriend = state.friends.find((f) => !f.isWaitingInvite) || state.friends[0];

  if (!state.hasCompletedOnboarding) {
    return (
      <ErrorBoundary>
        <OnboardingModal
          onGoogleSignIn={handleGoogleSignIn}
          onContinueGuest={handleContinueGuest}
          authError={authError}
          isSigningIn={isSigningIn}
        />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-b from-[#DDF7C6] via-[#EEF9E6] to-[#F4FAF0] text-[#1C3318] pb-24 lg:pb-10">
        {/* Clean 3-zone Top Bar Contract */}
        <header className="sticky top-0 z-30 bg-[#E6F8D8]/90 backdrop-blur-md border-b border-[#CFE7BE]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-6">
            <button
              type="button"
              onClick={() => setActiveTab('today')}
              className="flex items-center gap-2 font-display text-lg font-extrabold tracking-tight text-[#1E3A17] whitespace-nowrap shrink-0"
            >
              <span className="w-7 h-7 rounded-xl bg-[#45B321] text-white flex items-center justify-center text-sm shadow-[0_2px_0_#2F8B15]">
                W
              </span>
              Widgetable
            </button>

            <nav
              aria-label="Primary"
              className="hidden md:flex items-center gap-5 text-sm font-bold text-[#4C6B43]"
            >
              {DESKTOP_NAV.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`whitespace-nowrap shrink-0 px-3 py-1.5 rounded-full transition-all ${
                    activeTab === item.id
                      ? 'bg-[#45B321] text-white shadow-[0_2px_0_#2F8B15]'
                      : 'hover:bg-white/70 hover:text-[#1C3318]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setPinModalOpen(true)}
                className="px-4 py-2 rounded-full bg-[#45B321] text-white text-xs font-extrabold hover:bg-[#3EA31D] shadow-[0_3px_0_#2F8B15] active:translate-y-0.5 active:shadow-none transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 min-h-[38px]"
              >
                <PenTool className="w-3.5 h-3.5" />
                Pin It!
              </button>
            </div>
          </div>
        </header>

        {/* Main Workspace + Live Phone Screen Preview */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8 items-start">
            <div className="min-w-0">
              {activeTab === 'today' && (
                <TodayHub
                  state={state}
                  onUpdateStatus={handleUpdateStatus}
                  onSendMissYou={handleSendMissYou}
                  onSendMessage={(friendId, text) => handleSendMessage(friendId, text, 'text')}
                  onReserveSpot={handleReserveSpot}
                  onRemoveFriend={handleRemoveFriend}
                  onNudgeFriend={handleNudgeFriend}
                  onAddFriendByCode={handleAddFriendByCode}
                  onOpenSleep={() => setSleepModalOpen(true)}
                  onOpenTracker={() => setTrackerModalOpen(true)}
                  onOpenMoodJar={() => setMoodJarModalOpen(true)}
                  onOpenPinIt={() => setPinModalOpen(true)}
                />
              )}

              {activeTab === 'home' && (
                <HomeHub
                  state={state}
                  onNavigate={setActiveTab}
                  onSendMissYou={handleSendMissYou}
                  onOpenCustomizer={(type) => {
                    setEditingWidget(null);
                    setCustomizerType(type);
                    setCustomizerOpen(true);
                  }}
                  onOpenPinIt={() => setPinModalOpen(true)}
                  onOpenSleep={() => setSleepModalOpen(true)}
                  onOpenTracker={() => setTrackerModalOpen(true)}
                  onOpenMoodJar={() => setMoodJarModalOpen(true)}
                  onClaimDailyGift={handleClaimDailyGift}
                />
              )}

              {activeTab === 'pets' && (
                <PetsView
                  pets={state.pets}
                  activePetId={state.activePetId}
                  coins={state.user.coins}
                  widgetableCode={state.user.widgetableCode}
                  onSelectPet={(id) => setState((prev) => ({ ...prev, activePetId: id }))}
                  onCare={handlePetCare}
                  onHatchNow={handleHatchNow}
                  onSpeedUpEgg={handleSpeedUpEgg}
                  onSetOutfit={handleSetOutfit}
                  onToggleFurniture={handleToggleFurniture}
                  onAdoptEgg={handleAdoptEgg}
                  onOpenWidgetCustomizer={() => {
                    setEditingWidget(null);
                    setCustomizerType('pet');
                    setCustomizerOpen(true);
                  }}
                  onClaimCoins={handleClaimCoins}
                />
              )}

              {activeTab === 'garden' && (
                <GardenView
                  plants={state.plants}
                  onCarePlant={handleCarePlant}
                  onPlantSeed={handlePlantSeed}
                />
              )}

              {activeTab === 'social' && (
                <SocialView
                  state={state}
                  onUpdateStatus={handleUpdateStatus}
                  onAddFriendByCode={handleAddFriendByCode}
                  onNudgeFriend={handleNudgeFriend}
                  onRemoveFriend={handleRemoveFriend}
                  onSendMissYou={handleSendMissYou}
                  onPostMoment={handlePostMoment}
                  onLikeMoment={handleLikeMoment}
                  onCommentMoment={handleCommentMoment}
                  onSendMessage={handleSendMessage}
                  onOpenPinIt={() => setPinModalOpen(true)}
                />
              )}

              {activeTab === 'wellbeing' && (
                <WellbeingView
                  state={state}
                  onLogMood={handleLogMood}
                  onAdjustTracker={handleAdjustTracker}
                  onAddTracker={(label, emoji, goal) => handleAddTracker(label, emoji, goal)}
                  onUpdateSleep={(hours) => handleUpdateSleep(hours)}
                  onTogglePermission={(k) => handleTogglePermission(k)}
                  onUpdateCoords={(lat, lon, city) =>
                    setState((prev) => ({
                      ...prev,
                      user: { ...prev.user, myLat: lat, myLon: lon, myCity: city },
                    }))
                  }
                />
              )}

              {activeTab === 'themes' && (
                <ThemesView
                  state={state}
                  onApplyTheme={handleApplyTheme}
                  onAddAiWallpaper={handleAddAiWallpaper}
                  onMatchFriendTheme={handleMatchFriendTheme}
                />
              )}

              {activeTab === 'profile' && (
                <ProfileView
                  state={state}
                  distanceUnit={distanceUnit}
                  onChangeDistanceUnit={setDistanceUnit}
                  onUpdateDisplayName={(name) => {
                    setState((prev) => ({ ...prev, user: { ...prev.user, displayName: name } }));
                    showToast('Nickname saved');
                  }}
                  onTogglePermission={handleTogglePermission}
                  onClaimDailyGift={handleClaimDailyGift}
                  onNavigate={setActiveTab}
                  onOpenTracker={() => setTrackerModalOpen(true)}
                  onOpenWidgetCustomizer={() => {
                    setEditingWidget(null);
                    setCustomizerType('distance');
                    setCustomizerOpen(true);
                  }}
                  onGoogleSignIn={() => handleGoogleSignIn()}
                  onSignOut={handleSignOut}
                />
              )}
            </div>

            {/* Sticky live phone screen simulator on desktop */}
            <div className="lg:sticky lg:top-20 pt-2 lg:pt-0">
              <PhonePreview
                state={state}
                onSendMissYou={handleSendMissYou}
                onNavigate={setActiveTab}
                onOpenCustomizer={(w) => {
                  setEditingWidget(w || null);
                  setCustomizerType(w?.type || 'distance');
                  setCustomizerOpen(true);
                }}
              />
            </div>
          </div>
        </main>

        {/* Reference-Video 5-Tab Mobile Bottom Bar: Today · Friends · (+) Pin It! · Explore · Me */}
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t-2 border-[#DCECD2] grid grid-cols-5 items-center h-[68px] px-1 shadow-[0_-4px_18px_rgba(36,80,22,0.08)]"
        >
          <button
            type="button"
            onClick={() => setActiveTab('today')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-extrabold transition-colors min-h-[48px] ${
              activeTab === 'today' ? 'text-[#45B321]' : 'text-[#6A8163]'
            }`}
          >
            <Sparkles className="w-5 h-5" />
            <span>Today</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('social')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-extrabold transition-colors min-h-[48px] ${
              activeTab === 'social' ? 'text-[#45B321]' : 'text-[#6A8163]'
            }`}
          >
            <Users className="w-5 h-5" />
            <span>Friends</span>
          </button>

          {/* Raised center green + create / Pin It! button */}
          <div className="flex flex-col items-center justify-center">
            <button
              type="button"
              onClick={() => setPinModalOpen(true)}
              aria-label="Pin It! Create"
              className="-mt-6 w-14 h-14 rounded-full bg-[#45B321] text-white flex items-center justify-center border-4 border-white shadow-[0_5px_0_#2F8B15] active:translate-y-0.5 active:shadow-none transition-all"
            >
              <Plus className="w-7 h-7 stroke-[3]" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-extrabold transition-colors min-h-[48px] ${
              activeTab === 'home' ? 'text-[#45B321]' : 'text-[#6A8163]'
            }`}
          >
            <Compass className="w-5 h-5" />
            <span>Explore</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-extrabold transition-colors min-h-[48px] ${
              activeTab === 'profile' ? 'text-[#45B321]' : 'text-[#6A8163]'
            }`}
          >
            <User className="w-5 h-5" />
            <span>Me</span>
          </button>
        </nav>

        {/* Secondary accessible quick routes */}
        <div className="sr-only">
          <button type="button" onClick={() => setActiveTab('wellbeing')}>
            <HeartPulse /> Wellbeing
          </button>
          <button type="button" onClick={() => setActiveTab('themes')}>
            <Palette /> Themes
          </button>
        </div>

        {/* Full-screen Reference-Video Modals */}
        {sleepModalOpen && (
          <SleepModal
            user={state.user}
            friend={primaryActiveFriend}
            onUpdateSleep={handleUpdateSleep}
            onTogglePermission={() => handleTogglePermission('sleepDataAccess')}
            onClose={() => setSleepModalOpen(false)}
          />
        )}

        {moodJarModalOpen && (
          <MoodJarModal
            moods={state.moods}
            soundEnabled={state.user.permissions.soundEnabled ?? true}
            vibrationEnabled={state.user.permissions.vibrationEnabled ?? true}
            jarStyle={state.user.jarStyle || 'classic'}
            jarSize={state.user.jarSize || 'small'}
            onLogMood={handleLogMood}
            onToggleSetting={(key) => handleTogglePermission(key)}
            onChangeJarStyle={(jarStyle) =>
              setState((prev) => ({ ...prev, user: { ...prev.user, jarStyle } }))
            }
            onChangeJarSize={(jarSize) =>
              setState((prev) => ({ ...prev, user: { ...prev.user, jarSize } }))
            }
            onClose={() => setMoodJarModalOpen(false)}
          />
        )}

        {trackerModalOpen && (
          <TrackerModal
            trackers={state.trackers}
            onAdjust={handleAdjustTracker}
            onReset={handleResetTracker}
            onAddTracker={handleAddTracker}
            onDeleteTracker={handleDeleteTracker}
            onClose={() => setTrackerModalOpen(false)}
          />
        )}

        {customizerOpen && (
          <WidgetCustomizer
            friends={state.friends}
            initialWidget={editingWidget}
            initialType={customizerType}
            onSave={handleSaveWidget}
            onClose={() => setCustomizerOpen(false)}
          />
        )}

        {pinModalOpen && (
          <PinItModal
            friends={state.friends}
            onPin={handleAddPin}
            onClose={() => setPinModalOpen(false)}
          />
        )}

        {/* Toast confirmation */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-full bg-[#1C3318] text-white text-xs font-bold shadow-lg whitespace-nowrap"
          >
            {toast}
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
