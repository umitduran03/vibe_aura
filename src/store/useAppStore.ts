// ============================================
// VibeCheckr — Zustand Global State Store
// ============================================

import { create } from "zustand";

// AI'dan beklenen JSON formatı (Bireysel)
export interface AuraResult {
  aura_name: string;
  aura_score: number;
  analysis_text: string;
  theme_color_hex: string;
  toxicComment: string;
  traits: string[];
  isUnlocked?: boolean;
}

// AI'dan beklenen JSON formatı (Duo)
export interface DuoResult {
  duoScore: number;
  person1Score?: number;
  person2Score?: number;
  winner?: 1 | 2;
  title: string;
  toxicComment: string;
  redFlag: string;
  analysis_text: string;
  theme_color_hex: string;
  isUnlocked?: boolean;
}

// AI'dan beklenen JSON formatı (Extras)
export interface ExtrasResult {
  title: string;
  analysis_text: string;
  verdict: string;
  theme_color_hex: string;
  delulu_score?: number;
  vibe_check?: string;
  roast?: string | null;
  rizz_options?: { type: string; text: string }[];
  // Profile Autopsy specific fields
  profile_overall_score?: number;
  profile_green_flags?: string[];
  profile_red_flags?: string[];
  profile_top_fixes?: string[];
  profile_platform?: string;
  profile_mode?: "self" | "other";
}

export interface ExtrasFormData {
  yourZodiac?: string;
  exZodiac?: string;
  theirZodiac?: string;
  situation?: string;
  photo?: string;
  yourPhoto?: string;
  theirPhoto?: string;
  currentMood?: string;
  breakupDynamic?: string;
  relationshipDuration?: string;
  talkingDuration?: string;
  metInPerson?: string;
  screenshots?: string[];
  chatText?: string;
  draftText?: string;
  // Profile Autopsy specific fields
  profileMode?: "self" | "other";
  platform?: string;
  [key: string]: any;
}


// Kullanıcı verileri
export interface UserData {
  age: number;
  zodiac: string | null;
  relationship: string | null;
  magicText: string;
}

// Duo Kişi Verileri
export interface DuoPersonData {
  age: number;
  zodiac: string | null;
  photoBase64: string | null;
}

export type AnalysisMode = "solo" | "duo";
export type SoloScenario = "general" | "roast" | "soulmate";
export type DuoRelationType = "flirt" | "ex" | "platonic" | "bff" | "battle";
export type ExtrasType = "toxic-ex" | "situationship" | "mood-reset" | "delulu-check" | "rizz-architect" | "profile-autopsy";

export type AppScreen = "splash" | "onboarding" | "wizard" | "analyzing" | "result" | "extras-result";

interface AppState {
  // — Auth —
  userId: string | null;
  isGuest: boolean;
  displayName: string | null;
  profilePhotoUrl: string | null;

  // — Locale (dil) —
  locale: "en" | "tr";
  // — Screen —
  currentScreen: AppScreen;
  wizardStep: number;
  wizardDirection: number;

  // — Analysis Mode —
  analysisMode: AnalysisMode;
  soloScenario: SoloScenario;

  // — User Data (Solo) —
  userData: UserData;

  // — Duo Data —
  duoPerson1: DuoPersonData;
  duoPerson2: DuoPersonData;
  duoRelationType: DuoRelationType;
  duoMagicText: string;
  duoResult: DuoResult | null;

  // — Photo (Solo) —
  photoUrl: string | null;
  isUploadingPhoto: boolean;

  // — Token —
  tokenBalance: number;
  isBalanceLoaded: boolean;
  isTokenModalOpen: boolean;
  tokenModalInitialView: "gate" | "store";
  unlockAnalysisTrigger: number;
  isSettingsOpen: boolean;

  // — Result (AI JSON — Solo) —
  auraResult: AuraResult | null;
  isAnalyzing: boolean;

  // — VIP / Subscription —
  vipExpiry: string | null;
  welcomeOfferClaimed: boolean;
  claimedStreakMilestones: number[];
  rewardToastMessage: string | null;

  // — Extras —
  extrasType: ExtrasType | null;
  isExtrasModalOpen: boolean;
  extrasFormData: ExtrasFormData | null;
  extrasResult: ExtrasResult | null;
  extrasAnalysisTrigger: number;
  isExtrasShowcaseOpen: boolean;

  // — UI State —
  isConnecting: boolean;

  // — Onboarding Preferences —
  gender: string | null;
  preference: string | null;
  isPreferencesLoaded: boolean;

  // — Network —
  isOnline: boolean;

  // — Auth Settling (ITP Race Condition Guard) —
  isAuthSettling: boolean;

  // — Firestore Terms Guard —
  hasAcceptedTerms: boolean | null;

  // — PWA Install —
  deferredPrompt: any | null;
  isInstallable: boolean;
  hasDismissedInstall: boolean;

  // ========== Actions ==========
  setUserId: (uid: string | null) => void;
  setIsGuest: (isGuest: boolean) => void;
  setDisplayName: (displayName: string | null) => void;
  setProfilePhotoUrl: (url: string | null) => void;
  setLocale: (locale: "en" | "tr") => void;
  setTokenBalance: (balance: number) => void;
  setBalanceLoaded: (loaded: boolean) => void;
  setTokenModalOpen: (isOpen: boolean) => void;
  openTokenModal: (initialView?: "gate" | "store") => void;
  triggerUnlockAnalysis: () => void;
  setSettingsOpen: (isOpen: boolean) => void;
  setScreen: (screen: AppScreen) => void;
  setWizardStep: (step: number, direction: number) => void;
  setAnalysisMode: (mode: AnalysisMode) => void;
  setSoloScenario: (scenario: SoloScenario) => void;
  updateUserData: (partial: Partial<UserData>) => void;
  setPhotoUrl: (url: string | null) => void;
  setIsUploadingPhoto: (v: boolean) => void;
  setAuraResult: (result: AuraResult | null) => void;
  setDuoResult: (result: DuoResult | null) => void;
  setIsAnalyzing: (v: boolean) => void;
  setIsOnline: (v: boolean) => void;
  setAuthSettling: (v: boolean) => void;
  setHasAcceptedTerms: (v: boolean | null) => void;
  setVipExpiry: (expiry: string | null) => void;
  setWelcomeOfferClaimed: (claimed: boolean) => void;
  setClaimedStreakMilestones: (milestones: number[]) => void;
  setRewardToastMessage: (msg: string | null) => void;
  setIsConnecting: (v: boolean) => void;

  setDeferredPrompt: (prompt: any | null) => void;
  setIsInstallable: (v: boolean) => void;
  setHasDismissedInstall: (v: boolean) => void;

  consumeToken: (amount?: number) => boolean;
  resetWizard: () => void;
  tryAgain: () => void;
  newAnalysis: () => void;
  // Duo actions
  updateDuoPerson1: (partial: Partial<DuoPersonData>) => void;
  updateDuoPerson2: (partial: Partial<DuoPersonData>) => void;
  setDuoRelationType: (type: DuoRelationType) => void;
  setDuoMagicText: (text: string) => void;
  // Extras actions
  setExtrasType: (type: ExtrasType | null) => void;
  setExtrasModalOpen: (isOpen: boolean) => void;
  setExtrasFormData: (data: ExtrasFormData | null) => void;
  setExtrasResult: (result: ExtrasResult | null) => void;
  triggerExtrasAnalysis: () => void;
  setExtrasShowcaseOpen: (isOpen: boolean) => void;

  // Preferences action
  setUserPreferences: (gender: string | null, preference: string | null) => void;
}

const initialUserData: UserData = {
  age: 25,
  zodiac: null,
  relationship: null,
  magicText: "",
};

const initialDuoPerson: DuoPersonData = {
  age: 25,
  zodiac: null,
  photoBase64: null,
};

export const useAppStore = create<AppState>((set, get) => ({
  // — Auth —
  userId: null,
  isGuest: false,
  displayName: null,
  profilePhotoUrl: null,

  // — Locale (dil) —
  locale: "en" as "en" | "tr",

  // — Initial State —
  currentScreen: "splash",
  wizardStep: 0,
  wizardDirection: 1,

  analysisMode: "solo",
  soloScenario: "general",

  userData: { ...initialUserData },

  duoPerson1: { ...initialDuoPerson },
  duoPerson2: { ...initialDuoPerson },
  duoRelationType: "flirt",
  duoMagicText: "",
  duoResult: null,

  photoUrl: null,
  isUploadingPhoto: false,

  tokenBalance: 0,
  isBalanceLoaded: false,
  isTokenModalOpen: false,
  tokenModalInitialView: "gate",
  unlockAnalysisTrigger: 0,
  isSettingsOpen: false,

  auraResult: null,
  isAnalyzing: false,

  vipExpiry: null,
  welcomeOfferClaimed: false,
  claimedStreakMilestones: [],
  rewardToastMessage: null,
  isConnecting: false,

  extrasType: null,
  isExtrasModalOpen: false,
  extrasFormData: null,
  extrasResult: null,
  extrasAnalysisTrigger: 0,
  isExtrasShowcaseOpen: false,

  gender: null,
  preference: null,
  isPreferencesLoaded: false,

  isOnline: true,
  isAuthSettling: true,
  hasAcceptedTerms: null,

  deferredPrompt: null,
  isInstallable: false,
  hasDismissedInstall: false,

  // ========== Actions ==========
  setUserId: (uid) => set({ userId: uid }),
  setIsGuest: (isGuest) => set({ isGuest }),
  setDisplayName: (displayName) => set({ displayName }),
  setProfilePhotoUrl: (profilePhotoUrl) => set({ profilePhotoUrl }),
  setLocale: (locale) => set({ locale }),
  setTokenBalance: (balance) => set({ tokenBalance: balance, isBalanceLoaded: true }),
  setBalanceLoaded: (loaded) => set({ isBalanceLoaded: loaded }),
  setTokenModalOpen: (isOpen) =>
    set((s) => ({
      isTokenModalOpen: isOpen,
      tokenModalInitialView: isOpen ? s.tokenModalInitialView : "gate",
    })),
  openTokenModal: (initialView = "gate") =>
    set({
      isTokenModalOpen: true,
      tokenModalInitialView: initialView,
    }),
  triggerUnlockAnalysis: () =>
    set((s) => ({ unlockAnalysisTrigger: s.unlockAnalysisTrigger + 1 })),
  setSettingsOpen: (isOpen) => set({ isSettingsOpen: isOpen }),
  setScreen: (screen) => set({ currentScreen: screen }),

  setWizardStep: (step, direction) =>
    set({ wizardStep: step, wizardDirection: direction }),

  setAnalysisMode: (mode) => set({ analysisMode: mode, wizardStep: 0 }),
  setSoloScenario: (scenario) => set({ soloScenario: scenario }),

  updateUserData: (partial) =>
    set((state) => ({
      userData: { ...state.userData, ...partial },
    })),

  setPhotoUrl: (url) => set({ photoUrl: url }),
  setIsUploadingPhoto: (v) => set({ isUploadingPhoto: v }),

  setAuraResult: (result) => set({ auraResult: result }),
  setDuoResult: (result) => set({ duoResult: result }),
  setIsAnalyzing: (v) => set({ isAnalyzing: v }),
  
  setVipExpiry: (expiry) => set({ vipExpiry: expiry }),
  setWelcomeOfferClaimed: (welcomeOfferClaimed) => set({ welcomeOfferClaimed }),
  setClaimedStreakMilestones: (claimedStreakMilestones) => set({ claimedStreakMilestones }),
  setRewardToastMessage: (rewardToastMessage) => set({ rewardToastMessage }),
  setIsConnecting: (v) => set({ isConnecting: v }),

  setIsOnline: (v) => set({ isOnline: v }),
  setAuthSettling: (v) => set({ isAuthSettling: v }),
  setHasAcceptedTerms: (v) => set({ hasAcceptedTerms: v }),

  setDeferredPrompt: (prompt) => set({ deferredPrompt: prompt }),
  setIsInstallable: (v) => set({ isInstallable: v }),
  setHasDismissedInstall: (v) => set({ hasDismissedInstall: v }),

  consumeToken: (amount = 1) => {
    const { tokenBalance, vipExpiry } = get();
    
    if (vipExpiry) {
      const expiryDate = new Date(vipExpiry);
      if (expiryDate > new Date()) {
        return true; 
      }
    }
    
    if (tokenBalance < amount) return false;
    set({ tokenBalance: tokenBalance - amount });
    return true;
  },

  // Duo actions
  updateDuoPerson1: (partial) =>
    set((state) => ({
      duoPerson1: { ...state.duoPerson1, ...partial },
    })),
  updateDuoPerson2: (partial) =>
    set((state) => ({
      duoPerson2: { ...state.duoPerson2, ...partial },
    })),
  setDuoRelationType: (type) => set({ duoRelationType: type }),
  setDuoMagicText: (text) => set({ duoMagicText: text }),

  // Extras actions
  setExtrasType: (type) => set({ extrasType: type }),
  setExtrasModalOpen: (isOpen) => set({ isExtrasModalOpen: isOpen }),
  setExtrasFormData: (data) => set({ extrasFormData: data }),
  setExtrasResult: (result) => set({ extrasResult: result }),
  triggerExtrasAnalysis: () => set((s) => ({ extrasAnalysisTrigger: s.extrasAnalysisTrigger + 1 })),
  setExtrasShowcaseOpen: (isOpen) => set({ isExtrasShowcaseOpen: isOpen }),

  setUserPreferences: (gender, preference) => set({ gender, preference, isPreferencesLoaded: true }),

  resetWizard: () =>
    set({
      currentScreen: "wizard",
      wizardStep: 0,
      wizardDirection: 1,
      analysisMode: "solo",
      soloScenario: "general",
      userData: { ...initialUserData },
      duoPerson1: { ...initialDuoPerson },
      duoPerson2: { ...initialDuoPerson },
      duoRelationType: "flirt",
      duoMagicText: "",
      photoUrl: null,
      isUploadingPhoto: false,
      auraResult: null,
      duoResult: null,
      isAnalyzing: false,
      isTokenModalOpen: false,
      isSettingsOpen: false,
      extrasType: null,
      extrasFormData: null,
      extrasResult: null,
      isExtrasShowcaseOpen: false,
    }),

  tryAgain: () =>
    set((s) => ({
      currentScreen: "wizard",
      // If it's extras, stay on step 0 since extras modal only has 1 step. 
      // For solo/duo, we go to a step where they can easily re-submit or edit without losing everything.
      // Let's just set step to 0 but keep all data.
      wizardStep: 0, 
      wizardDirection: -1,
      auraResult: null,
      duoResult: null,
      extrasResult: null,
      isAnalyzing: false,
    })),

  newAnalysis: () =>
    set((s) => ({
      currentScreen: "wizard",
      wizardStep: 0,
      wizardDirection: 1,
      // Keep mode, scenario, relation type, extras type!
      userData: { ...initialUserData },
      duoPerson1: { ...initialDuoPerson },
      duoPerson2: { ...initialDuoPerson },
      duoMagicText: "",
      photoUrl: null,
      isUploadingPhoto: false,
      auraResult: null,
      duoResult: null,
      extrasFormData: null,
      extrasResult: null,
      isAnalyzing: false,
    })),
}));
