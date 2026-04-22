import Constants from "expo-constants";
import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getInfoApp } from "@/src/rpc";

interface AppConfig {
  [key: string]: any; 
}

interface CachedData {
  data: AppConfig;
  timestamp: number;
}

interface InformationContextType {
  configError: string | null;
  configLoading: boolean;
  appConfig: AppConfig | null;
  onRefresh: () => void;
}

const InformationContext = createContext<InformationContextType | undefined>(undefined);

export const useInformation = (): InformationContextType => {
  const context = useContext(InformationContext);
  if (!context) {
    throw new Error("useInformation must be used within an InformationProvider");
  }
  return context;
};

const STORAGE_KEY = "app_config_cache";
const CACHE_DURATION = 6 * 60 * 60 * 1000;

const normalizeGeminiModelName = (rawModel?: string): string | null => {
  if (!rawModel) return null;
  const trimmed = rawModel.trim();
  if (!trimmed) return null;
  const withoutModelsPrefix = trimmed.replace(/^models\//i, "");
  const slashParts = withoutModelsPrefix.split("/");
  const candidate = slashParts[slashParts.length - 1]?.trim() || "";
  return candidate || null;
};

const normalizeConfig = (config: AppConfig): AppConfig => {
  const appData = config?.app_data;
  if (!appData || typeof appData !== "object") return config;

  const geminiModel = normalizeGeminiModelName(appData.gemini_model);
  if (!geminiModel) {
    console.error("❌ Missing app_data.gemini_model in remote config. Gemini analysis is disabled.");
    return config;
  }

  return {
    ...config,
    app_data: {
      ...appData,
      gemini_model: geminiModel,
    },
  };
};

interface InformationProviderProps {
  children: ReactNode;
}

export const InformationProvider: React.FC<InformationProviderProps> = ({ children }) => {
  const [configLoading, setConfigLoading] = useState<boolean>(false);
  const [configError, setConfigError] = useState<string | null>(null);
  const [appConfig, setAppConfig] = useState<AppConfig | null>(null);
  const [isRefresh, setIsRefresh] = useState<boolean>(false);

  useEffect(() => {
    console.log("🚀 Initializing configuration...");
    const controller = new AbortController();
    initConfiguration(controller);

    return () => {
      console.log("🛑 Aborting configuration fetch");
      controller.abort();
    };
  }, [isRefresh]);

  const getCachedConfig = async (): Promise<{ data: AppConfig; isExpired: boolean } | null> => {
    try {
      const cached = await AsyncStorage.getItem(STORAGE_KEY);
      if (!cached) {
        console.log("📦 No cache found");
        return null;
      }

      const parsed: CachedData = JSON.parse(cached);
      const now = Date.now();
      const age = now - parsed.timestamp;
      const isExpired = age > CACHE_DURATION;

      console.log(
        `📦 Cache found | Age: ${(age / 1000 / 60).toFixed(1)} min | Expired: ${isExpired}`
      );

      return {
        data: parsed.data,
        isExpired,
      };
    } catch (e) {
      console.log("❌ Error reading cache:", e);
      return null;
    }
  };

  const saveCache = async (data: AppConfig): Promise<void> => {
    console.log("💾 Saving config to cache");
    const cachePayload: CachedData = {
      data,
      timestamp: Date.now(),
    };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(cachePayload));
  };

  const initConfiguration = async (controller: AbortController): Promise<void> => {
    setConfigLoading(true);
    setConfigError(null);

    const cached = await getCachedConfig();

    // ✅ Cache valide
    if (cached && !cached.isExpired) {
      console.log("✅ Using valid cache (no fetch needed)");
      setAppConfig(normalizeConfig(cached.data));
      setConfigLoading(false);
      return;
    }

    // ⏳ Cache expiré mais utilisable (Stale data)
    if (cached && cached.isExpired) {
      console.log("⏳ Cache expired — using stale data & revalidating");
      setAppConfig(normalizeConfig(cached.data));
    }

    // 🌐 Fetch serveur
    try {
      console.log("🌐 Fetching remote configuration...");

      const name =
        Constants.expoConfig?.android?.package ||
        Constants.expoConfig?.ios?.bundleIdentifier;

      if (!name) {
        throw new Error("Package name not found");
      }

      const { data, error } = await getInfoApp(
        name, 
        Constants.expoConfig?.version || "1.0.0", 
        Constants.platform?.ios ? "ios" : "android"
      );

      if (error) {
        throw new Error(error.message);
      }

      console.log("✅ Remote config received:", data);

      if (!data) {
        throw new Error("No configuration found");
      }

      const normalizedData = normalizeConfig(data);
      await saveCache(normalizedData);

      console.log("🎉 App config updated from server");
      setAppConfig(normalizedData);
    } catch (error: any) {
      console.log("❌ Fetch failed:", error.message);

      if (!cached) {
        console.log("🚫 No cache available — critical error");
        setConfigError(
          "Unable to load configuration. Please check your connection."
        );
      } else {
        console.log("🔁 Using stale cache as fallback");
      }
    } finally {
      setConfigLoading(false);
      setIsRefresh(false);
      console.log("🏁 Configuration process finished\n");
    }
  };

  const onRefresh = (): void => {
    console.log("🔄 Manual refresh triggered");
    setIsRefresh(true);
  };

  return (
    <InformationContext.Provider
      value={{
        configError,
        configLoading,
        appConfig,
        onRefresh,
      }}
    >
      {children}
    </InformationContext.Provider>
  );
};