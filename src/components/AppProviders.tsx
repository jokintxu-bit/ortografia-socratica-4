"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from "firebase/auth";
import {
  createGoogleProvider,
  getAllowedStudentDomains,
  getFirebaseServices,
  isAllowedStudentEmail,
  isFirebaseConfigured,
  isTeacherEmail,
} from "@/lib/firebase-client";
import {
  loadOrCreateStudentProgress,
  saveStudentProgressToFirestore,
} from "@/lib/firestore-repository";
import { createInitialStore } from "@/lib/socratic-engine";
import {
  getServerProgressSnapshot,
  localProgressRepository,
  subscribeProgressChanges,
} from "@/lib/storage";
import type { StudentProfile, StudentProgressStore } from "@/types/pedagogy";

interface AppSessionContextValue {
  firebaseConfigured: boolean;
  allowedStudentDomains: string[];
  authLoading: boolean;
  signingIn: boolean;
  user: User | null;
  isTeacher: boolean;
  authError: string | null;
  syncStatus: "local" | "syncing" | "synced" | "error";
  store: StudentProgressStore;
  hydrated: boolean;
  signInWithGoogle: (options?: { asTeacher?: boolean }) => Promise<void>;
  signOutUser: () => Promise<void>;
  updateStore: (
    updater: (prev: StudentProgressStore) => StudentProgressStore
  ) => void;
  updateClassroom: (classroom: string) => void;
  resetProgress: () => void;
}

function getFirebaseErrorCode(err: unknown): string {
  if (err && typeof err === "object" && "code" in err) {
    return String((err as { code?: string }).code ?? "");
  }
  return "";
}

function mapFirebaseAuthError(err: unknown): string | null {
  const code = getFirebaseErrorCode(err);
  if (
    code === "auth/popup-closed-by-user" ||
    code === "auth/cancelled-popup-request"
  ) {
    return null;
  }
  if (code === "auth/unauthorized-domain") {
    return "Este dominio web no está autorizado en Firebase (Authentication → Settings → Authorized domains).";
  }
  if (
    code === "auth/operation-not-allowed" ||
    code === "auth/admin-restricted-operation"
  ) {
    return "El acceso con Google todavía no está activado en Firebase Authentication.";
  }
  if (code === "auth/network-request-failed") {
    return "Sin conexión a internet. Comprueba el Wi-Fi del aula e inténtalo de nuevo.";
  }
  if (code === "auth/account-exists-with-different-credential") {
    return "Esta cuenta ya existe con otro método de acceso.";
  }
  return `No se pudo iniciar sesión con Google Workspace${code ? ` (${code})` : ""}. Si Google muestra «Acceso bloqueado», el administrador del colegio debe autorizar la app.`;
}

const emptySubscribe = () => () => {};
const AppSessionContext = createContext<AppSessionContextValue | null>(null);

export function AppProviders({ children }: { children: ReactNode }) {
  const firebaseConfigured = isFirebaseConfigured();
  const allowedStudentDomains = getAllowedStudentDomains();

  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const localStore = useSyncExternalStore(
    subscribeProgressChanges,
    () => localProgressRepository.load(),
    getServerProgressSnapshot
  );

  const [user, setUser] = useState<User | null>(null);
  const [cloudStore, setCloudStore] = useState<StudentProgressStore | null>(
    null
  );
  const [authLoading, setAuthLoading] = useState<boolean>(firebaseConfigured);
  const [signingIn, setSigningIn] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<
    "local" | "syncing" | "synced" | "error"
  >("local");

  const store = user && cloudStore ? cloudStore : localStore;
  const storeRef = useRef(store);
  const userRef = useRef<User | null>(null);
  const signingInRef = useRef(false);

  useEffect(() => {
    storeRef.current = store;
  }, [store]);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    if (!firebaseConfigured) {
      return;
    }

    const services = getFirebaseServices();
    if (!services) {
      return;
    }

    // Handle fallback redirect sign-in results on Chromebooks/iPads with blocked popups
    void getRedirectResult(services.auth).catch((err) => {
      const message = mapFirebaseAuthError(err);
      if (message) {
        setAuthError(message);
      }
    });

    const unsubscribe = onAuthStateChanged(services.auth, async (nextUser) => {
      if (!nextUser) {
        setUser(null);
        setCloudStore(null);
        userRef.current = null;
        setSyncStatus("local");
        setAuthLoading(false);
        return;
      }

      if (!isAllowedStudentEmail(nextUser.email)) {
        const domains = getAllowedStudentDomains();
        const formatted = domains.map((d) => `@${d}`).join(" o ");
        setAuthError(
          `Usa tu cuenta del colegio (${formatted}) en lugar de un correo personal.`
        );
        await signOut(services.auth);
        setUser(null);
        setCloudStore(null);
        userRef.current = null;
        setAuthLoading(false);
        return;
      }

      setAuthError(null);
      setUser(nextUser);
      userRef.current = nextUser;
      setSyncStatus("syncing");

      const profile: StudentProfile = {
        id: nextUser.uid,
        displayName: nextUser.displayName || nextUser.email || "Alumno/a",
        email: nextUser.email ?? undefined,
        grade: "4.º Primaria",
      };

      try {
        const localCurrent = localProgressRepository.load();
        const loaded = await loadOrCreateStudentProgress(
          profile,
          localCurrent
        );
        storeRef.current = loaded;
        setCloudStore(loaded);
        localProgressRepository.save(loaded);
        setSyncStatus("synced");
      } catch {
        setSyncStatus("error");
      } finally {
        setAuthLoading(false);
      }
    });

    return () => unsubscribe();
  }, [firebaseConfigured]);

  const signInWithGoogle = useCallback(
    async (options?: { asTeacher?: boolean }) => {
      const services = getFirebaseServices();
      if (!services || signingInRef.current) return;
      signingInRef.current = true;
      setSigningIn(true);
      setAuthError(null);
      const provider = createGoogleProvider({ asTeacher: options?.asTeacher });
      try {
        await signInWithPopup(services.auth, provider);
      } catch (err) {
        const code = getFirebaseErrorCode(err);
        if (
          code === "auth/popup-blocked" ||
          code === "auth/operation-not-supported-in-this-environment"
        ) {
          try {
            await signInWithRedirect(services.auth, provider);
            return;
          } catch (redirectErr) {
            const message = mapFirebaseAuthError(redirectErr);
            if (message) {
              setAuthError(message);
            }
            return;
          }
        }
        const message = mapFirebaseAuthError(err);
        if (message) {
          setAuthError(message);
        }
      } finally {
        signingInRef.current = false;
        setSigningIn(false);
      }
    },
    []
  );

  const signOutUser = useCallback(async () => {
    const services = getFirebaseServices();
    if (!services) return;
    await signOut(services.auth);
    setCloudStore(null);
    const freshLocal = localProgressRepository.reset();
    storeRef.current = freshLocal;
    setSyncStatus("local");
  }, []);

  const updateStore = useCallback(
    (updater: (prev: StudentProgressStore) => StudentProgressStore) => {
      const next = updater(storeRef.current);
      storeRef.current = next;
      localProgressRepository.save(next);

      const activeUser = userRef.current;
      if (activeUser && isFirebaseConfigured()) {
        setCloudStore(next);
        setSyncStatus("syncing");
        void saveStudentProgressToFirestore(activeUser.uid, next)
          .then(() => setSyncStatus("synced"))
          .catch(() => setSyncStatus("error"));
      }
    },
    []
  );

  const updateClassroom = useCallback(
    (classroom: string) => {
      updateStore((prev) => ({
        ...prev,
        studentProfile: {
          ...prev.studentProfile,
          classroom: classroom.trim() || undefined,
        },
      }));
    },
    [updateStore]
  );

  const resetProgress = useCallback(() => {
    const activeUser = userRef.current;
    const fresh = createInitialStore();
    if (activeUser) {
      fresh.studentProfile = {
        id: activeUser.uid,
        displayName:
          activeUser.displayName || activeUser.email || "Alumno/a de 4.º",
        email: activeUser.email ?? undefined,
        classroom: storeRef.current.studentProfile.classroom,
        grade: "4.º Primaria",
      };
    }
    storeRef.current = fresh;
    localProgressRepository.save(fresh);

    if (activeUser && isFirebaseConfigured()) {
      setCloudStore(fresh);
      setSyncStatus("syncing");
      void saveStudentProgressToFirestore(activeUser.uid, fresh)
        .then(() => setSyncStatus("synced"))
        .catch(() => setSyncStatus("error"));
    }
  }, []);

  const isTeacher = Boolean(user && isTeacherEmail(user.email));

  return (
    <AppSessionContext.Provider
      value={{
        firebaseConfigured,
        allowedStudentDomains,
        authLoading,
        signingIn,
        user,
        isTeacher,
        authError,
        syncStatus,
        store,
        hydrated,
        signInWithGoogle,
        signOutUser,
        updateStore,
        updateClassroom,
        resetProgress,
      }}
    >
      {children}
    </AppSessionContext.Provider>
  );
}

export function useAppSession(): AppSessionContextValue {
  const ctx = useContext(AppSessionContext);
  if (!ctx) {
    throw new Error("useAppSession must be used inside AppProviders");
  }
  return ctx;
}
