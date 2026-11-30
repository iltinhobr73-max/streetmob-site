"use client";

import { createContext, useContext } from "react";
import { defaultSettings, type StoreSettings } from "@/lib/storeSettingsDefaults";

const SettingsContext = createContext<StoreSettings>(defaultSettings);

export function StoreSettingsProvider({ settings, children }: { settings: StoreSettings; children: React.ReactNode }) {
  return <SettingsContext.Provider value={settings}>{children}</SettingsContext.Provider>;
}

export function useStoreSettings() {
  return useContext(SettingsContext);
}
