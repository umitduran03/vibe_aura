import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { auth, db } from "@/lib/firebase";
import { doc, updateDoc } from "firebase/firestore";
import { getApiUrl } from "@/lib/api";
import { STREAK_MILESTONE_DAYS } from "@/lib/economy";
import { useAppStore } from "@/store/useAppStore";

export interface StreakState {
  streakCount: number;
  lastAnalysisDate: string | null; // ISO Date string e.g. '2026-06-01'
  lostStreakCount: number;
  isRecoveryModalOpen: boolean;
  isStreakInfoModalOpen: boolean;
  
  // Actions
  triggerAnalysis: () => void;
  recoverStreak: () => void;
  declineRecovery: () => void;
  openRecoveryModal: () => void;
  closeRecoveryModal: () => void;
  openStreakInfoModal: () => void;
  closeStreakInfoModal: () => void;
}

// Helper to sync to firebase
const syncToFirebase = async (data: Partial<StreakState>): Promise<void> => {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  try {
    const userRef = doc(db, "users", uid);
    const updateData: any = {};
    if (data.streakCount !== undefined) updateData.streakCount = data.streakCount;
    if (data.lastAnalysisDate !== undefined) updateData.lastAnalysisDate = data.lastAnalysisDate;
    if (data.lostStreakCount !== undefined) updateData.lostStreakCount = data.lostStreakCount;
    
    if (Object.keys(updateData).length > 0) {
      await updateDoc(userRef, updateData);
    }
  } catch (err) {
    console.error("Streak sync error:", err);
  }
};

let isClaimingMilestone = false;

const checkAndClaimStreakMilestone = async (newStreakCount: number): Promise<void> => {
  if (isClaimingMilestone) return;
  const user = auth.currentUser;
  if (!user) return;

  const claimed = useAppStore.getState().claimedStreakMilestones;
  const hasEligible = STREAK_MILESTONE_DAYS.some(
    (day) => newStreakCount >= day && !claimed.includes(day)
  );
  if (!hasEligible) return;

  isClaimingMilestone = true;
  try {
    const idToken = await user.getIdToken();
    const res = await fetch(getApiUrl("/api/streak/claim-milestone"), {
      method: "POST",
      headers: { Authorization: `Bearer ${idToken}` },
    });
    if (!res.ok) return;
    const data = await res.json().catch(() => ({}));
    if (Array.isArray(data?.claimedStreakMilestones)) {
      useAppStore.getState().setClaimedStreakMilestones(data.claimedStreakMilestones);
    } else if (Array.isArray(data?.milestones) && data.milestones.length > 0) {
      const merged = Array.from(new Set([...useAppStore.getState().claimedStreakMilestones, ...data.milestones]));
      useAppStore.getState().setClaimedStreakMilestones(merged);
    }
    if (typeof data?.rewarded === "number" && data.rewarded > 0 && Array.isArray(data?.milestones)) {
      useAppStore
        .getState()
        .setRewardToastMessage(`streak:${data.milestones.join(",")}:${data.rewarded}`);
    }
  } catch (err) {
    console.warn("[Streak] Milestone claim failed (non-blocking):", err);
  } finally {
    isClaimingMilestone = false;
  }
};

const safeLocalStorage = {
  getItem: (name: string) => {
    try { return localStorage.getItem(name); } catch(e) { return null; }
  },
  setItem: (name: string, value: string) => {
    try { localStorage.setItem(name, value); } catch(e) {}
  },
  removeItem: (name: string) => {
    try { localStorage.removeItem(name); } catch(e) {}
  }
};

export const useStreakStore = create<StreakState>()(
  persist(
    (set, get) => ({
      streakCount: 0,
      lastAnalysisDate: null,
      lostStreakCount: 0,
      isRecoveryModalOpen: false,
      isStreakInfoModalOpen: false,

      triggerAnalysis: () => {
        const { lastAnalysisDate, streakCount, isRecoveryModalOpen } = get();
        
        // If recovery modal is already waiting for a decision, don't process new triggers
        if (isRecoveryModalOpen) return;

        const todayDate = new Date();
        const todayStr = todayDate.toISOString().split("T")[0];
        
        if (!lastAnalysisDate) {
          // First time ever
          const newState = { streakCount: 1, lastAnalysisDate: todayStr };
          set(newState);
          void syncToFirebase(newState);
          return;
        }

        if (lastAnalysisDate === todayStr) {
          // Already triggered today, check if any milestone wasn't claimed yet
          void checkAndClaimStreakMilestone(streakCount);
          return;
        }

        const lastDate = new Date(lastAnalysisDate);
        // Reset time to midnight for accurate day difference calculation
        lastDate.setHours(0, 0, 0, 0);
        const todayMidnight = new Date(todayDate);
        todayMidnight.setHours(0, 0, 0, 0);
        
        const diffTime = Math.abs(todayMidnight.getTime() - lastDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
          // Dün girmiş, seriyi uzat
          const newStreak = streakCount + 1;
          const newState = { streakCount: newStreak, lastAnalysisDate: todayStr };
          set(newState);
          void syncToFirebase(newState).then(() => checkAndClaimStreakMilestone(newStreak));
        } else if (diffDays > 1) {
          // Seri bozulmuş!
          // Sadece eğer eski streak > 1 ise kurtarmaya değecek bir şey vardır.
          if (streakCount > 1) {
            const newState = { 
              lostStreakCount: streakCount,
              isRecoveryModalOpen: true,
            };
            set(newState);
            void syncToFirebase(newState);
          } else {
            // Eğer streak zaten 0 veya 1 ise kurtarma sormaya gerek yok, direkt sıfırla başlat.
            const newState = { streakCount: 1, lastAnalysisDate: todayStr, lostStreakCount: 0 };
            set(newState);
            void syncToFirebase(newState);
          }
        }
      },

      recoverStreak: () => {
        const { lostStreakCount } = get();
        const todayStr = new Date().toISOString().split("T")[0];
        const recoveredStreak = lostStreakCount + 1;
        const newState = { 
          streakCount: recoveredStreak, // Kurtarıldı ve bugünün puanı eklendi
          lastAnalysisDate: todayStr,
          lostStreakCount: 0,
          isRecoveryModalOpen: false
        };
        set(newState);
        void syncToFirebase(newState).then(() => checkAndClaimStreakMilestone(recoveredStreak));
      },

      declineRecovery: () => {
        const todayStr = new Date().toISOString().split("T")[0];
        const newState = { 
          streakCount: 1, // Seri sıfırlandı
          lastAnalysisDate: todayStr,
          lostStreakCount: 0,
          isRecoveryModalOpen: false
        };
        set(newState);
        void syncToFirebase(newState);
      },

      openRecoveryModal: () => set({ isRecoveryModalOpen: true }),
      closeRecoveryModal: () => set({ isRecoveryModalOpen: false }),
      openStreakInfoModal: () => set({ isStreakInfoModalOpen: true }),
      closeStreakInfoModal: () => set({ isStreakInfoModalOpen: false }),
    }),
    {
      name: "vibecheckr-streak-storage", // name of the item in the storage (must be unique)
      storage: createJSONStorage(() => safeLocalStorage), 
    }
  )
);
