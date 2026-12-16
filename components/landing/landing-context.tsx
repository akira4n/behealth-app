"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type ModalId = "eye" | null;
export type PillarTab = "mata" | "tubuh" | "nutrisi" | "pikiran";

interface LandingContextValue {
  activeModal: ModalId;
  openModal: (id: Exclude<ModalId, null>) => void;
  closeModal: () => void;
  activeTab: PillarTab;
  setActiveTab: (tab: PillarTab) => void;
  jumpToTab: (tab: PillarTab) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const LandingContext = createContext<LandingContextValue | null>(null);

export function LandingProvider({ children }: { children: ReactNode }) {
  const [activeModal, setActiveModal] = useState<ModalId>(null);
  const [activeTab, setActiveTab] = useState<PillarTab>("mata");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openModal = useCallback((id: Exclude<ModalId, null>) => {
    setActiveModal(id);
  }, []);

  const closeModal = useCallback(() => {
    setActiveModal(null);
  }, []);

  const jumpToTab = useCallback((tab: PillarTab) => {
    setActiveTab(tab);
    document.getElementById("fitur")?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2800);
  }, []);

  useEffect(() => {
    document.body.style.overflow = activeModal ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [activeModal]);

  useEffect(() => {
    if (!activeModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveModal(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeModal]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  return (
    <LandingContext.Provider
      value={{
        activeModal,
        openModal,
        closeModal,
        activeTab,
        setActiveTab,
        jumpToTab,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </LandingContext.Provider>
  );
}

export function useLanding() {
  const ctx = useContext(LandingContext);
  if (!ctx) {
    throw new Error("useLanding must be used within a LandingProvider");
  }
  return ctx;
}
