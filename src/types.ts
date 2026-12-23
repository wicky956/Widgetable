export type NavTab =
  | 'today'
  | 'home'
  | 'pets'
  | 'garden'
  | 'social'
  | 'wellbeing'
  | 'themes'
  | 'profile';

export type DistanceUnit = 'km' | 'mile' | 'yard';

export type WidgetKind =
  | 'pet'
  | 'status'
  | 'distance'
  | 'missYou'
  | 'moodBubble'
  | 'moodJar'
  | 'pinIt'
  | 'sleep'
  | 'tracker'
  | 'ourDays';

export type PetSpecies = 'shiba' | 'cat' | 'bunny' | 'frog';
export type PetStage = 'egg' | 'baby' | 'grown';
export type PetCareAction = 'feed' | 'bathe' | 'play' | 'sleep';
export type PetOutfit = 'none' | 'scarf' | 'bucket-hat' | 'round-glasses' | 'bow';
export type PetFurniture = 'lamp' | 'plant' | 'fox-plush' | 'rug';

export type PlantSpecies = 'daisy' | 'tulip' | 'mint' | 'ivy';
export type PlantCareItem = 'water' | 'sunlight' | 'fertilizer' | 'pest';

export type MoodType =
  | 'awful'
  | 'bad'
  | 'neutral'
  | 'good'
  | 'great'
  | 'happy'
  | 'calm'
  | 'loved'
  | 'cozy'
  | 'tired'
  | 'excited'
  | 'silly'
  | 'rainy';

export type PinKind = 'note' | 'doodle' | 'snap' | 'emoji';

export type WallpaperStyle = 'paper-cut' | '3d-art' | 'ai-design' | 'botanical';

export interface FriendProfile {
  id: string;
  name: string;
  initials: string;
  widgetableCode: string;
  relationship: 'partner' | 'bestie' | 'friend';
  avatarColor: string;
  statusEmoji: string;
  statusLabel: string;
  statusCaption: string;
  statusUpdatedAt: number;
  lat: number;
  lon: number;
  cityLabel: string;
  sleepHours: number;
  sleepQuality: number;
  missYouCount: number;
  matchedThemeId: string;
  isOnline: boolean;
  isWaitingInvite?: boolean;
  invitedAtMs?: number;
  nudgesCount?: number;
}

export interface PetState {
  id: string;
  name: string;
  species: PetSpecies;
  stage: PetStage;
  eggType: 'blessed' | 'premium' | 'meadow';
  hatchAtMs: number;
  coParentIds: string[];
  coParentName: string;
  hunger: number; // 0..100
  hygiene: number; // 0..100
  joy: number; // 0..100
  energy: number; // 0..100
  xp: number;
  level: number;
  outfit: PetOutfit;
  furniture: PetFurniture[];
  lastCareNote: string;
  updatedAt: number;
}

export interface GardenPlant {
  id: string;
  name: string;
  species: PlantSpecies;
  hydration: number; // 0..100
  sunlight: number; // 0..100
  nutrient: number; // 0..100
  growthPct: number; // 0..100
  stage: 'seed' | 'sprout' | 'bud' | 'bloom';
  lastWateredAt: number;
  hasPest?: boolean;
}

export interface MoodEntry {
  id: string;
  mood: MoodType;
  emoji: string;
  label: string;
  note: string;
  tags?: string[];
  impacts?: string[];
  color: string;
  createdAt: number;
  authorName: string;
}

export interface PinItem {
  id: string;
  authorName: string;
  recipientId: string;
  recipientName: string;
  kind: PinKind;
  text: string;
  emoji: string;
  doodleDataUrl?: string;
  bgColor: string;
  createdAt: number;
}

export interface MomentComment {
  id: string;
  authorName: string;
  text: string;
  createdAt: number;
}

export interface MomentPost {
  id: string;
  authorName: string;
  authorInitials: string;
  authorColor: string;
  caption: string;
  emoji: string;
  likes: number;
  likedByMe: boolean;
  comments: MomentComment[];
  createdAt: number;
}

export interface TrackerLogItem {
  id: string;
  delta: number;
  timestamp: number;
}

export interface TrackerCounter {
  id: string;
  label: string;
  emoji: string;
  count: number;
  goal: number;
  streak?: number;
  accentHex: string;
  logs?: TrackerLogItem[];
  updatedAt: number;
}

export interface ChatMessage {
  id: string;
  friendId: string;
  sender: 'me' | 'friend';
  text: string;
  kind: 'text' | 'co-parent-invite' | 'miss-you';
  createdAt: number;
}

export interface WidgetPlacement {
  id: string;
  type: WidgetKind;
  targetScreen: 'home' | 'lock';
  friendId: string;
  title: string;
  unit: DistanceUnit;
  bgColor: string;
  borderColor: string;
  fontStyle: 'rounded' | 'serif' | 'mono';
  fontColor: string;
  createdAt: number;
}

export interface WallpaperTheme {
  id: string;
  title: string;
  style: WallpaperStyle;
  description: string;
  imageUrl?: string;
  bgGradientFrom: string;
  bgGradientTo: string;
  layerColors: string[];
  accentColor: string;
  celestialMotif?: 'moon' | 'sun' | 'stars' | 'clouds';
  isAiGenerated?: boolean;
}

export interface PermissionsState {
  trackingConsent: boolean;
  locationAccess: boolean;
  sleepDataAccess: boolean;
  notificationsEnabled: boolean;
  soundEnabled?: boolean;
  vibrationEnabled?: boolean;
}

export interface UserState {
  uid: string | null;
  displayName: string;
  email: string | null;
  photoURL: string | null;
  widgetableCode: string;
  isGuestPreview: boolean;
  statusEmoji: string;
  statusLabel: string;
  statusCaption: string;
  myLat: number;
  myLon: number;
  myCity: string;
  sleepHours: number;
  sleepQuality: number;
  bedtime?: string;
  sleepGoalHours?: number;
  coins: number;
  dayStreak: number;
  lastDailyGiftClaimDate: string | null;
  relationshipStartDate: string;
  activeThemeId: string;
  jarStyle?: 'classic' | 'blossom' | 'starlight';
  jarSize?: 'small' | 'large';
  permissions: PermissionsState;
}

export interface AppStateSnapshot {
  user: UserState;
  friends: FriendProfile[];
  pets: PetState[];
  activePetId: string;
  plants: GardenPlant[];
  moods: MoodEntry[];
  pins: PinItem[];
  moments: MomentPost[];
  trackers: TrackerCounter[];
  messages: ChatMessage[];
  widgets: WidgetPlacement[];
  wallpapers: WallpaperTheme[];
  hasCompletedOnboarding: boolean;
}
