import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Device from 'expo-device';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImageManipulator from 'expo-image-manipulator';
import * as Localization from 'expo-localization';
import { useState } from 'react';
import uuid from 'react-native-uuid';
import { languages } from '../../utils/language';
import { useAuth } from '../context/AuthContext';
import { uploadCarPhoto, insertAnalyseSupabase, insertScanPictureSupabase, updateAnalyseUriSupabase } from '../lib/supabaseAnalyses';
import { supabaseUrl, supabaseAnonKey } from '../lib/supabase';

const DEFAULT_GEMINI_MODEL = "gemini-3.1-flash-lite-preview";
const DEFAULT_ANALYSIS_BRAND = "food";
const DEFAULT_ANALYSIS_MODEL = "scan";
const TEMP_ANALYSIS_PREFIX = "temp_analysis_";
const LOCAL_PROMPT_TEMPLATE = `You are an ingredient safety analyzer. The user language is $(language)$.
Analyze the food package image and return ONLY valid JSON (no markdown, no extra text).

If the image does not show a readable ingredient label, return:
{
  "error": "No readable ingredient label detected."
}

If readable, return:
{
  "product_name": "string",
  "brand": "string",
  "summary": "short, clear safety summary in user language",
  "ingredients_detected": ["string"],
  "allergens": ["string"],
  "additives": [
    {
      "name": "string",
      "risk_level": "low|medium|high",
      "reason": "short reason in user language"
    }
  ],
  "overall_risk_score": 1,
  "quick_verdict": "safe|caution|avoid"
}

Rules:
- Use only information inferable from the visible label.
- Keep language simple and non-technical.
- If uncertain, say so briefly in summary/reason.
- overall_risk_score must be an integer from 1 to 10.`;

export const useImageAnalysis = () => {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const { user } = useAuth();

  /** Fire-and-forget — never block the analysis path on analytics */
  const enqueueLog = (payload) => {
    void logRequest(payload).catch(() => {});
  };

  const convertAndCompressToBase64 = async (uri, quality = 0.5, width = 800) => {
    try {
      setProgress(6);
      const compressed = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width } }],
        { compress: quality, format: ImageManipulator.SaveFormat.JPEG }
      );

      setProgress(28);
      const base64 = await FileSystem.readAsStringAsync(compressed.uri, {
        encoding: "base64",
      });

      setProgress(44);
      return `data:image/jpeg;base64,${base64}`;
    } catch (err) {
      console.error("Erreur conversion base64:", err);
      return null;
    }
  };

  const logRequest = async ({ status, errorMsg, targetLanguage, json }) => {
    try {
      const name = Constants.expoConfig?.android?.package || Constants.expoConfig?.ios?.bundleIdentifier || 'unknown';
      const locales = Localization.getLocales();
      const version = Constants.expoConfig?.version || '1.0.0';
      let country = null;
      if (locales && locales.length > 0) {
        country = locales[0].regionCode || null;
      }
      const manufacturer = Device.brand;

      await fetch(`${supabaseUrl}/rest/v1/logs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: supabaseAnonKey,
          Authorization: `Bearer ${supabaseAnonKey}`,
        },
        body: JSON.stringify({
          site_name: name,
          version: version,
          language: targetLanguage,
          country: country,
          manufacturer : manufacturer,
          status: status,
          error: errorMsg || null,
          log_data: json,
          created_at: new Date().toISOString()
        }),
      });
    } catch (err) {
      console.warn("Failed to log request:", err.message);
    }
  };

  /*const postInfosApp = async (error, isSuccessful, json, targetLanguage) => {
    const API_KEY = "apinodejsmongoose";
    const name = Constants.expoConfig?.android?.package;

    const locales = Localization.getLocales();
    const version = Constants.expoConfig.version || '1.0.0';
    let country = null;
    if (locales && locales.length > 0) {
      country = locales[0].regionCode || null; // Exemple: "FR", "US", etc.
    }
    const manufacturer = Device.brand;
  
    await fetch(
      `https://api-nodejs-mongoose.vercel.app/api/dynamic?db=recognizerai&collection=return`,
      {
        method: "POST",
        headers: {
          "x-api-key": API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          error: error,
          isSuccessful: isSuccessful,
          json: json,
          country: country,
          manufacturer : manufacturer,
          targetlanguage : targetLanguage,
          name: name,
          version: version,
          date: Date.now()
        }),
      }
    );
  };*/

  const analyzeImage = async (infos, base64Image, originalUri, targetLanguage = null, options = {}) => {
    const model = infos?.gemini_model || DEFAULT_GEMINI_MODEL;
    console.log("[Analysis] start", {
      hasPrompt: !!infos?.prompt,
      model,
      hasBase64Image: !!base64Image,
      targetLanguage,
    });
    if (!model) {
      console.error("[Analysis] missing config", {
        hasPrompt: false,
        model,
      });
      throw new Error("Configuration missing: Gemini model is required.");
    }
    if (!LOCAL_PROMPT_TEMPLATE.trim()) {
      console.error("[Analysis] prompt template is intentionally blank");
      throw new Error("Prompt template is blank. Add a new template before running analysis.");
    }
    if (!base64Image) {
      console.error("[Analysis] missing image payload");
      throw new Error("Image manquante");
    }
      
    const languageObj = languages.find(lang => lang.code === targetLanguage) || null;
    const languageName = languageObj ? languageObj.name : 'English';

    console.log("Analyse de l'image avec la langue cible :", languageName);

    setLoading(true);
    setProgress(50);

    try {

      const prompt = LOCAL_PROMPT_TEMPLATE.replace(/\$\(\language\)\$/g, `"${languageName}"`);
      const images = [base64Image];
      // Keep package/bundle as site identifier in backend logs.
      const site_name = Constants.expoConfig?.android?.package
        || Constants.expoConfig?.ios?.bundleIdentifier
        || infos.site_name;

      setProgress(58);
      const requestBody = {
        prompt,
        images,
        model,
        site_name,
      };
      console.log("[Analysis] calling edge function", {
        model,
        promptLength: prompt.length,
        imageCount: images.length,
        imageBytesApprox: base64Image.length,
        site_name,
      });

      const response = await fetch(
        `${supabaseUrl.replace(/\/$/, "")}/functions/v1/ask-gemini`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${supabaseAnonKey}`,
          },
          body: JSON.stringify(requestBody),
        }
      );

      const responseText = await response.text();
      console.log("[Analysis] edge function response", {
        ok: response.ok,
        status: response.status,
        statusText: response.statusText,
        bodyPreview: responseText?.slice(0, 500),
      });
      setProgress(74);

      if (!response.ok) {
        let serverMessage = "";
        try {
          const parsed = responseText ? JSON.parse(responseText) : null;
          const detail =
            parsed?.reason ??
            parsed?.error?.message ??
            parsed?.error ??
            parsed?.message ??
            "";
          serverMessage =
            typeof detail === "string" && detail.trim()
              ? detail.trim()
              : responseText?.slice(0, 400) ?? "";
        } catch (_) {
          serverMessage = responseText?.slice(0, 400) || "";
        }
        const message = response.status === 500
          ? (serverMessage || "Erreur serveur (500). Réessayez ou vérifiez la fonction Supabase.")
          : `Erreur HTTP ${response.status}${serverMessage ? ": " + serverMessage : ""}`;
        throw new Error(message);
      }

      let data = responseText ? JSON.parse(responseText) : null;
      console.log("[Analysis] parsed response type", {
        isObject: !!data && typeof data === "object",
        keys: data && typeof data === "object" ? Object.keys(data).slice(0, 20) : [],
      });

      // Compatibility fallback: if backend returns a wrapped message shape, extract JSON content.
      const content = data?.choices?.[0]?.message?.content;
      if (content && typeof content === 'string') {
        try {
          const cleaned = content.replace(/^```json\s*/i, '').replace(/\s*```\s*$/i, '').trim();
          data = JSON.parse(cleaned);
          console.log("[Analysis] parsed wrapped content fallback");
        } catch (e) {
          console.warn('Could not parse wrapped content as JSON', e);
        }
      }

      console.log(data)

      if (data?.error) {
        enqueueLog({ status: "error", errorMsg: data?.error, targetLanguage: targetLanguage });
        return { guid: null, error: data?.error };
      }

      if (!data) {
        enqueueLog({ status: "error", errorMsg: "No Data", targetLanguage: targetLanguage });
        return { guid: null, data: null, error: "error during image analysis" };
      }

      setProgress(86);
      const guid = uuid.v4();
      const analysisLabel =
        data?.product_name ||
        data?.item_name ||
        data?.name ||
        data?.title ||
        data?.summary ||
        "ingredient-scan";
      const key = String(analysisLabel).trim().toLowerCase().replace(/\s+/g, "-");
      const brand = DEFAULT_ANALYSIS_BRAND;
      const modelName = DEFAULT_ANALYSIS_MODEL;
      console.log("[Analysis] normalized analysis identity", { key, brand, modelName });

      const displayUri = options?.displayUri || originalUri;
      const ingredientLocalUri = options?.ingredientUri || originalUri;
      const localSnapshot = {
        guid,
        name: "",
        uri: displayUri,
        json: JSON.stringify({ ...data, ingredient_image_uri: ingredientLocalUri }),
        brand,
        model: modelName,
        favorite: false,
      };
      await AsyncStorage.setItem(`${TEMP_ANALYSIS_PREFIX}${guid}`, JSON.stringify(localSnapshot));

      if (!user?.id) {
        enqueueLog({ status: "error", errorMsg: "Save requires signed-in user", targetLanguage });
        return { guid: null, errorKey: "image_save_requires_sign_in" };
      }

      const uploadDisplayUri = await prepareImageForCloudUpload(displayUri);
      try {
        const publicUrl = await uploadCarPhoto(user.id, guid, uploadDisplayUri || displayUri);
        let ingredientPublicUrl = publicUrl;
        if (ingredientLocalUri && ingredientLocalUri !== displayUri) {
          try {
            const uploadIngredientUri = await prepareImageForCloudUpload(ingredientLocalUri);
            ingredientPublicUrl = await uploadCarPhoto(
              user.id,
              `${guid}-ingredients`,
              uploadIngredientUri || ingredientLocalUri
            );
            await insertScanPictureSupabase(user.id, {
              analysisId: guid,
              imageUrl: ingredientPublicUrl,
              source: "ingredients",
            });
          } catch (ingredientPersistErr) {
            console.warn("Ingredient image save failed:", ingredientPersistErr);
          }
        }
        const jsonWithImageRefs = JSON.stringify({
          ...data,
          item_image_uri: publicUrl,
          ingredient_image_uri: ingredientPublicUrl,
        });
        await insertAnalyseSupabase(user.id, {
          guid,
          name: "",
          uri: publicUrl,
          json: jsonWithImageRefs,
          brand,
          model: modelName,
        });
        await insertScanPictureSupabase(user.id, {
          analysisId: guid,
          imageUrl: publicUrl,
          source: "camera",
        });
      } catch (persistErr) {
        console.error("Supabase save failed:", persistErr);
        enqueueLog({
          status: "error",
          errorMsg: persistErr?.message ?? String(persistErr),
          targetLanguage,
        });
        // Keep UX flowing: result page can load this guid from local temp cache.
        setProgress(100);
        return { guid, data: { ...data, ingredient_image_uri: ingredientLocalUri }, localOnly: true };
      }

      await AsyncStorage.removeItem(`${TEMP_ANALYSIS_PREFIX}${guid}`).catch(() => {});
      enqueueLog({ status: "success", errorMsg: null, targetLanguage, json: JSON.stringify(data) });
      setProgress(100);
      return { guid, data };
    } catch (err) {
      console.error("Erreur analyse:", err);
      console.error("[Analysis] failure details", {
        message: err?.message,
        stack: err?.stack,
        targetLanguage,
        model: infos?.gemini_model || null,
      });
      enqueueLog({ status: "error", errorMsg: err.message, targetLanguage });
      return { guid: null, error: err.message };
    } finally {
      setLoading(false);
    }

  };

  /*const parseAnalysisResult = (result) => {
    try {
      const cleanJson = result.replace(/```json|```/g, '').trim();
      return JSON.parse(cleanJson);
    } catch (error) {
      console.error('Parsing error:', error);
      return null;
    }
  };*/

  /** Resize/compress for Storage upload; uses manipulator temp/cache output only (no SQLite / document copy). */
  const prepareImageForCloudUpload = async (uri) => {
    try {
      const result = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 512 } }],
        { compress: 0.6, format: ImageManipulator.SaveFormat.WEBP }
      );
      return result.uri;
    } catch (err) {
      console.warn("prepareImageForCloudUpload:", err);
      return null;
    }
  };

  const resetAnalysisProgress = () => {
    setProgress(0);
  };

  const updateAnalysisCollectionPhoto = async (guid, localUri) => {
    if (!user?.id) throw new Error("Save requires signed-in user");
    if (!guid || !localUri) throw new Error("Missing guid or image");
    const uploadUri = await prepareImageForCloudUpload(localUri);
    const publicUrl = await uploadCarPhoto(user.id, guid, uploadUri || localUri);
    await updateAnalyseUriSupabase(user.id, guid, publicUrl);
    await insertScanPictureSupabase(user.id, {
      analysisId: guid,
      imageUrl: publicUrl,
      source: "other",
    });
    return publicUrl;
  };

  return {
    loading,
    progress,
    resetAnalysisProgress,
    convertAndCompressToBase64,
    analyzeImage,
    updateAnalysisCollectionPhoto,
  };
};
