"use client";

import { useEffect, useRef } from "react";
import { useAppStore } from "@/store/useAppStore";
import { onAuthChange, ensureUserDoc, listenUserData, handleRedirectResult, completePendingDelete, completePendingGuestLink, claimPendingReferral } from "@/lib/auth";
import { useStreakStore } from "@/store/useStreakStore";

/**
 * AuthProvider — Auth dinleyicisini yönetir.
 *
 * Race Condition Fix (ITP Guard):
 * 1. ÖNCE redirect sonucunu çöz (Safari ITP loop kırıcı)
 * 2. SONRA onAuthStateChanged dinleyicisini başlat
 * 3. İlk auth state callback'i geldiğinde kilidi aç
 *
 * Firestore Terms Guard:
 * - Kullanıcı giriş yaptığında users/{uid}.hasAcceptedTerms kontrol edilir
 * - Bu bilgi Zustand'a yazılır ve UI katmanı buna göre yönlendirilir
 */
export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const setUserId = useAppStore((s) => s.setUserId);
  const setIsGuest = useAppStore((s) => s.setIsGuest);
  const setDisplayName = useAppStore((s) => s.setDisplayName);
  const setProfilePhotoUrl = useAppStore((s) => s.setProfilePhotoUrl);
  const setTokenBalance = useAppStore((s) => s.setTokenBalance);
  const setVipExpiry = useAppStore((s) => s.setVipExpiry);
  const setBalanceLoaded = useAppStore((s) => s.setBalanceLoaded);
  const setAuthSettling = useAppStore((s) => s.setAuthSettling);
  const setHasAcceptedTerms = useAppStore((s) => s.setHasAcceptedTerms);
  const unsubRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    let isMounted = true;
    let unsubscribeAuth: (() => void) | undefined;

    // 🛡️ Güvenlik zamanlayıcısı: Firebase 4 sn içinde yanıt vermezse
    // (yavaş ağ, cold start vb.) kullanıcıyı spinner'da bırakmadan serbest bırak
    const safetyTimer = setTimeout(() => {
      if (isMounted) {
        console.warn("[AuthProvider] Auth settling timed out after 4s — forcing unlock.");
        setAuthSettling(false);
      }
    }, 4000);

    async function initAuth() {
      // 1️⃣ Redirect sonucunu ÖNCE çöz — bu bitmeden auth state dinlemeye BAŞLAMA
      try {
        await handleRedirectResult();
      } catch (err) {
        console.warn("[AuthProvider] Redirect result check failed:", err);
      }

      // Redirect sonrası bekleyen hesap silme işlemi varsa tamamla.
      // completePendingDelete true dönerse kullanıcı silindi demektir;
      // onAuthChange user=null ile zaten tetiklenecek, başka bir şey yapmaya gerek yok.
      try {
        const deleted = await completePendingDelete();
        if (deleted) {
          // Silme tamamlandı — onAuthChange user=null ile devam edecek
          clearTimeout(safetyTimer);
          if (isMounted) setAuthSettling(false);
          return;
        }
      } catch (err) {
        console.warn("[AuthProvider] completePendingDelete failed:", err);
      }

      // 2️⃣ Redirect çözüldü — artık güvenle auth state dinleyebiliriz
      unsubscribeAuth = onAuthChange(async (user) => {
        // Önceki dinlemeyi temizle
        unsubRef.current?.();
        unsubRef.current = null;

        if (user) {
          setUserId(user.uid);
          setIsGuest(user.isAnonymous);
          if (user.displayName) {
            setDisplayName(user.displayName);
          }
          if (user.photoURL) {
            setProfilePhotoUrl(user.photoURL);
          }

          try {
            // Firestore dökümanını garanti et (misafirler için 4, Google/Apple için 10 jeton verir)
            const balance = await ensureUserDoc(user);
            setTokenBalance(balance);
            if (user.displayName) {
              setDisplayName(user.displayName);
            }
            if (user.photoURL) {
              setProfilePhotoUrl(user.photoURL);
            }

            // Redirect ile misafir hesabı Google/Apple'a bağlandıysa +6 jeton ödülünü tamamla
            await completePendingGuestLink();

            // Kalıcı hesaplarda (?ref=uid) bekleyen arkadaş daveti ödülünü kontrol et
            if (!user.isAnonymous) {
              await claimPendingReferral().catch(() => 0);
            }

            let isPendingTerms = false;
            try {
              isPendingTerms = localStorage.getItem("pending_terms_accept") === "true";
              if (isPendingTerms) {
                localStorage.removeItem("pending_terms_accept");
                setHasAcceptedTerms(true); // Optimistik güncelleme (beklemeden)
                // Arka planda çalıştır, UI'ı bloklama
                import("@/lib/auth").then(({ acceptTerms }) => {
                  acceptTerms(user.uid).catch(console.error);
                }).catch(console.error);
              }
            } catch (storageErr) {
              console.warn("[AuthProvider] localStorage error:", storageErr);
            }

            // Gerçek zamanlı dinleme başlat — hasAcceptedTerms, displayName, photoURL ve isGuest de buradan gelir
            unsubRef.current = listenUserData(user.uid, ({ balance, vipExpiry, gender, preference, hasAcceptedTerms, displayName, photoURL, isGuest, streakCount, lastAnalysisDate, lostStreakCount, welcomeOfferClaimed, claimedStreakMilestones }) => {
              setTokenBalance(balance);
              setVipExpiry(vipExpiry);
              setDisplayName(displayName || user.displayName || null);
              setProfilePhotoUrl(photoURL || user.photoURL || null);
              // Firestore'da isGuest alanı bağlama sonrası anında false olur (linkWithPopup UID değiştirmediği için
              // closure içindeki eski user.isAnonymous yerine Firestore kaynağını baz alıyoruz).
              setIsGuest(isGuest);
              useAppStore.getState().setUserPreferences(gender, preference);
              useAppStore.getState().setWelcomeOfferClaimed(welcomeOfferClaimed);
              useAppStore.getState().setClaimedStreakMilestones(claimedStreakMilestones);
              
              useStreakStore.setState((state) => ({
                streakCount: streakCount ?? state.streakCount,
                lastAnalysisDate: lastAnalysisDate !== undefined ? lastAnalysisDate : state.lastAnalysisDate,
                lostStreakCount: lostStreakCount ?? state.lostStreakCount,
              }));
              
              // Eğer optimistik olarak true yaptıysak ve veritabanı henüz güncellenmediyse (eski snapshot), UI'ın titremesini engelle
              if (isPendingTerms && !hasAcceptedTerms) {
                return;
              }
              setHasAcceptedTerms(!!hasAcceptedTerms);
            });
          } catch (err) {
            console.error("[AuthProvider] User doc error:", err);
          }
        } else {
          setUserId(null);
          setIsGuest(false);
          setDisplayName(null);
          setProfilePhotoUrl(null);
          setTokenBalance(0);
          setBalanceLoaded(false);
          setVipExpiry(null);
          setHasAcceptedTerms(null);
          useAppStore.getState().setWelcomeOfferClaimed(false);
          useAppStore.getState().setClaimedStreakMilestones([]);
          useAppStore.getState().setUserPreferences(null, null);
          useAppStore.setState({ isPreferencesLoaded: false });
          useStreakStore.setState({ streakCount: 0, lastAnalysisDate: null, lostStreakCount: 0, isRecoveryModalOpen: false });
        }

        // 3️⃣ Auth state belirlendi — kilidi aç, UI'ı serbest bırak
        clearTimeout(safetyTimer); // Firebase zamanında yanıt verdi, güvenlik timer'ına gerek yok
        if (isMounted) {
          setAuthSettling(false);
        }
      });
    }

    initAuth();

    return () => {
      isMounted = false;
      clearTimeout(safetyTimer);
      unsubscribeAuth?.();
      unsubRef.current?.();
    };
  }, [setUserId, setIsGuest, setDisplayName, setProfilePhotoUrl, setTokenBalance, setVipExpiry, setBalanceLoaded, setAuthSettling, setHasAcceptedTerms]);

  return <>{children}</>;
}
