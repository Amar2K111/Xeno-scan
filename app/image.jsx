import { useNavigation } from "@react-navigation/native";
import { CameraView } from "expo-camera";
import { useFocusEffect, useRouter } from "expo-router";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Animated, Dimensions, Image, Modal, Text, View, StyleSheet, Pressable } from "react-native";
import ConfirmDialog from "../components/modals/ConfirmDialog";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { CenteredMessageView } from "../components/views/CenteredMessageView";
import { CornerView } from "../components/views/CornerView";
import { useInformation } from "@/src/context/InformationContext";
import { useTranslation } from "../context/TranslationContext";
import { useCameraActions } from "../hook/useCameraActions";
import { useI18n } from "../hook/usei18n";
import { useImageAnalysis } from "../hook/useImageAnalysis";
import { usePremiumAccess } from "@/src/hook/usePremiumAccess";
import { RequestPermissionView } from "../components/views/RequestPermissionView";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "@/src/context/AuthContext";

/** One flat red fill while analysis runs (tuned red tone). */
const ANALYSIS_LIGHT_RED = "#fb7185";
const DEFAULT_GEMINI_MODEL = "gemini-3.1-flash-lite-preview";

const CameraAccessGate = memo(function CameraAccessGate({ colors, i18n, variant, insets, router, onPrimaryPress }) {
  const isSignIn = variant === "sign-in";
  return (
    <View style={[styles.gateRoot, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <Pressable onPress={() => router.back()} style={[styles.gateCloseBtn, { top: insets.top + 16 }]}>
        <Ionicons name="close" size={28} color={colors.foreground} />
      </Pressable>
      <View style={styles.gateCenterCol}>
        <MaterialCommunityIcons
          name={isSignIn ? "account-circle-outline" : "credit-card-outline"}
          size={56}
          color={colors.primary}
          style={{ marginBottom: 16 }}
        />
        <Text style={[styles.gateMessage, { color: colors.foreground }]}>
          {isSignIn ? i18n.t("image_gate_sign_in_message") : i18n.t("image_gate_subscribe_message")}
        </Text>
        <Pressable style={[styles.gateButton, { backgroundColor: colors.primary }]} onPress={onPrimaryPress}>
          <Text style={[styles.gateButtonText, { color: colors.primaryForeground }]}>
            {isSignIn ? i18n.t("image_gate_sign_in_button") : i18n.t("image_gate_subscribe_button")}
          </Text>
        </Pressable>
      </View>
    </View>
  );
});

const Identifier = () => {
  const IDEAL_ZOOM = 0.15;
  const CAMERA_HELP_SEEN_KEY = "camera_help_seen_v2";

  const router = useRouter();
  const { colors } = useTheme();
  const [error, setError] = useState(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [flashEnabled, setFlashEnabled] = useState(false);
  const [ingredientsPhoto, setIngredientsPhoto] = useState(null);
  const [itemPhoto, setItemPhoto] = useState(null);
  const [captureStep, setCaptureStep] = useState(1); // 1: ingredients, 2: item
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [infoDialog, setInfoDialog] = useState({ visible: false, title: "", message: "" });

  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { hasPremium, loading: premiumLoading } = usePremiumAccess();
  const { appConfig } = useInformation();
  const { user, loading: authLoading } = useAuth();
  const { analyzeImage, resetAnalysisProgress, convertAndCompressToBase64 } = useImageAnalysis();
  const [isNotCarError, setIsNotCarError] = useState(false);
  const { targetLanguage } = useTranslation();
  const i18n = useI18n(targetLanguage);
  
  const {
    permission,
    requestPermission,
    capturedImage,
    cameraRef,
    setCameraRef,
    facing,
    takePicture,
    toggleCameraFacing,
    resetImage,
    isBusy,
  } = useCameraActions();

  const screenW = Dimensions.get("window").width;
  const captureTrackW = screenW * 0.78;
  const captureBlobW = screenW * 0.3;
  const busySlideAnim = useRef(new Animated.Value(0)).current;
  const busySlideX = busySlideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-captureBlobW, captureTrackW],
  });

  useEffect(() => {
    if (!isBusy || isProcessing) {
      busySlideAnim.setValue(0);
      return undefined;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(busySlideAnim, {
          toValue: 1,
          duration: 1150,
          useNativeDriver: true,
        }),
        Animated.timing(busySlideAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [isBusy, isProcessing, busySlideAnim]);

  const getInstruction = () => {
    if (captureStep === 1) {
      return ingredientsPhoto
        ? "Ingredients photo captured."
        : "Take one picture of ingredients.";
    }
    return itemPhoto
      ? "Item photo captured. Press Next."
      : "Take one picture of item.";
  };

  const handleToggleFlash = () => {
    if (facing === "front" && !flashEnabled) {
      setInfoDialog({
        visible: true,
        title: i18n.t("image_flash_unavailable"),
        message: i18n.t("image_flash_rear_only"),
      });
      return;
    }
    setFlashEnabled((prev) => !prev);
  };

  const closeHelpModal = async () => {
    setShowHelpModal(false);
    try {
      await AsyncStorage.setItem(CAMERA_HELP_SEEN_KEY, "1");
    } catch (storageError) {
      // Non-blocking: failing to persist should not break camera usage.
    }
  };

  const handleDone = () => {
    if (!ingredientsPhoto || !itemPhoto) {
      setInfoDialog({
        visible: true,
        title: i18n.t("image_photo_required"),
        message: "Take both pictures first (ingredients and item), then press Next.",
      });
      return;
    }
    handleProcessImage(ingredientsPhoto);
  };

  const currentStepPhoto = captureStep === 1 ? ingredientsPhoto : itemPhoto;
  const hasPendingPhotos = !!currentStepPhoto;
  const isSingleModeCaptureLocked = !!currentStepPhoto;
  const doneHintText = !ingredientsPhoto || !itemPhoto
    ? "Take both pictures to continue."
    : "Both pictures saved. Press Next.";

  // Assign capture to ingredients first, then item — based on empty slots, not captureStep.
  // (captureStep could stay at 2 after deleting both thumbnails in the wrong order.)
  useEffect(() => {
    if (!capturedImage) return;

    setIngredientsPhoto((ingredients) => {
      if (!ingredients) {
        setCaptureStep(2);
        resetImage();
        return capturedImage;
      }
      setItemPhoto((item) => {
        if (!item) {
          resetImage();
          return capturedImage;
        }
        return item;
      });
      return ingredients;
    });
  }, [capturedImage, resetImage]);

  useEffect(() => {
    if (facing === "front" && flashEnabled) {
      setFlashEnabled(false);
    }
  }, [facing, flashEnabled]);

  // Help modal is manual-only (top-right help button).

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;
      // Ne pas repasser en "Initialisation" pendant l'analyse (photo de rien → on garde la caméra + overlay)
      if (!isProcessing) {
        setCameraReady(false);
      }
      const t = setTimeout(() => {
        if (isMounted && !isProcessing) {
          setCameraReady(true);
          resetImage();
          setIngredientsPhoto(null);
          setItemPhoto(null);
          setCaptureStep(1);
          // Ne pas effacer l'erreur ici : le message "pas une voiture" doit rester jusqu'au tap du user
        }
      }, 100);
      return () => {
        isMounted = false;
        clearTimeout(t);
      };
    }, [isProcessing])
  );

  const handleProcessImage = async (imageToProcess) => {
    if (isProcessing) return;
    console.log("[Image] handleProcessImage called", {
      hasImageToProcess: !!imageToProcess,
      hasPrompt: !!appConfig?.app_data?.prompt,
      geminiModel: appConfig?.app_data?.gemini_model || null,
      targetLanguage,
    });
    const resolvedGeminiModel = appConfig?.app_data?.gemini_model || DEFAULT_GEMINI_MODEL;
    if (!appConfig?.app_data?.gemini_model) {
      console.warn("[Image] app_data.gemini_model missing, using default model", {
        fallbackModel: DEFAULT_GEMINI_MODEL,
      });
    }
    resetAnalysisProgress();
    setIsProcessing(true);

    try {
      // Smaller JPEG + lower max dimension → faster upload & vision API; still enough for car ID
      const base64 = await convertAndCompressToBase64(imageToProcess, 0.68, 512);
      if (!base64) {
        console.error("[Image] base64 conversion failed");
        setError(i18n.t("image_analysis_failed"));
        setIsProcessing(false);
        return;
      }
      console.log("[Image] base64 conversion success", { base64Length: base64.length });
      const result = await analyzeImage(appConfig.app_data, base64, imageToProcess, targetLanguage, {
        displayUri: itemPhoto || imageToProcess,
        ingredientUri: ingredientsPhoto || imageToProcess,
      });
      const { guid, error, isNotCar, errorKey } = result;
      console.log("[Image] analyzeImage result", {
        guid,
        hasError: !!error,
        error,
        errorKey,
        isNotCar: !!isNotCar,
      });

      if (error || !guid) {
        setIsNotCarError(!!isNotCar);
        const fallbackMsg = errorKey ? i18n.t(errorKey) : (error || i18n.t("image_analysis_failed"));
        setError(isNotCar ? i18n.t("image_not_a_car") : fallbackMsg);
        setIsProcessing(false);
        return;
      }
      setIsNotCarError(false);

      setIsProcessing(false);
      setIngredientsPhoto(null);
      setItemPhoto(null);
      setCaptureStep(1);
      router.push(`/info/${guid}?source=camera`);
    } catch (err) {
      console.error("[Image] handleProcessImage catch", {
        message: err?.message,
        stack: err?.stack,
      });
      setIsNotCarError(false);
      setError(i18n.t("image_network_error"));
      setIsProcessing(false);
    }
  };

  if (authLoading || premiumLoading) return <CenteredMessageView text={i18n.t("image_initializing")} />;
  if (!user) {
    return (
      <CameraAccessGate
        colors={colors}
        i18n={i18n}
        variant="sign-in"
        insets={insets}
        router={router}
        onPrimaryPress={() => router.push("/(tabs)/me")}
      />
    );
  }
  if (!hasPremium && !appConfig?.app_data?.is_test) {
    return (
      <CameraAccessGate
        colors={colors}
        i18n={i18n}
        variant="subscribe"
        insets={insets}
        router={router}
        onPrimaryPress={() => router.push("/paywall")}
      />
    );
  }
  if (!permission?.granted) return <RequestPermissionView requestPermission={requestPermission} />;
  if (!cameraReady && !isProcessing) return <CenteredMessageView text={i18n.t("image_initializing")} />;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isProcessing ? ANALYSIS_LIGHT_RED : "#000",
          paddingTop: insets.top,
        },
      ]}
    >
      {error ? (
        <Pressable
          onPress={() => { setError(null); setIsNotCarError(false); }}
          style={[
            styles.errorBanner,
            { backgroundColor: isNotCarError ? "#722F37" : "#B91C1C" },
            isNotCarError && styles.errorBannerNotCar,
          ]}
        >
          {isNotCarError ? (
            <Ionicons name="car-outline" size={24} color="#FFF" style={styles.errorBannerIcon} />
          ) : null}
          <Text
            style={[styles.errorBannerText, isNotCarError && styles.errorBannerTextNotCar]}
            numberOfLines={isNotCarError ? 0 : 2}
          >
            {error}
          </Text>
          <Ionicons name="close-circle" size={22} color="#FFF" />
        </Pressable>
      ) : null}
      <View style={styles.cameraWrapper}>
        {/* Title only — masqué pendant l’analyse */}
        {!isProcessing ? (
          <View style={[styles.cameraHeaderLogoWrap, { top: insets.top + 18 }]} pointerEvents="none">
            <View style={styles.cameraHeaderBadge}>
              <Text style={styles.profileBrandTitle}>Xeno Scan</Text>
            </View>
          </View>
        ) : null}
        {!isProcessing ? (
          <CameraView
            ref={(ref) => setCameraRef(ref)}
            style={StyleSheet.absoluteFill}
            facing={facing}
            enableTorch={flashEnabled && facing === "back"}
            zoom={IDEAL_ZOOM}
            ratio="4:3"
          />
        ) : (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: ANALYSIS_LIGHT_RED }]} />
        )}

        {!isProcessing ? (
          <Pressable onPress={() => router.back()} style={styles.closeButton}>
            <Ionicons name="close" size={28} color="white" />
          </Pressable>
        ) : null}

        {!isProcessing ? (
          <View style={styles.topRightActions}>
            <Pressable style={styles.topIconButton} onPress={() => setShowHelpModal(true)}>
              <Ionicons name="help-circle-outline" size={24} color="#FFF" />
            </Pressable>
            <Pressable style={styles.topIconButton} onPress={handleToggleFlash}>
              <Ionicons
                name={flashEnabled ? "flash" : "flash-off"}
                size={22}
                color={flashEnabled ? colors.primary : "#FFF"}
              />
            </Pressable>
            <Pressable style={styles.topIconButton} onPress={toggleCameraFacing}>
              <Ionicons name="camera-reverse-outline" size={22} color="#FFF" />
            </Pressable>
          </View>
        ) : null}

        {isProcessing ? (
          <View style={styles.analysisOverlay} pointerEvents="auto">
            <Text style={styles.analysisLoadingBrandTitle}>Xeno Scan</Text>
            <ActivityIndicator size="large" color="#FFFFFF" />
          </View>
        ) : null}

        {isBusy && !isProcessing ? (
          <View style={[styles.captureBusyWrap, { bottom: 162 }]} pointerEvents="none">
            <Text style={styles.captureBusyText}>{i18n.t("image_capturing")}</Text>
            <View style={[styles.captureBusyTrack, { width: captureTrackW }]}>
              <Animated.View style={[styles.captureBusyBlob, { width: captureBlobW, transform: [{ translateX: busySlideX }] }]} />
            </View>
          </View>
        ) : null}

        {/* Message "pas une voiture" bien visible au centre — taper pour fermer */}
        {error && isNotCarError ? (
          <Pressable
            style={styles.notCarMessageCenter}
            onPress={() => { setError(null); setIsNotCarError(false); }}
          >
            <View style={styles.notCarMessageCard}>
              <Ionicons name="car-outline" size={40} color="#FFF" style={{ marginBottom: 12 }} />
              <Text style={styles.notCarMessageTitle}>{i18n.t("image_not_a_car")}</Text>
              <Text style={styles.notCarMessageHint}>
                {targetLanguage === "fr" ? "Prenez une photo d'un véhicule." : targetLanguage === "es" ? "Toma una foto de un vehículo." : "Please take a photo of a vehicle."}
              </Text>
              <Text style={styles.notCarMessageTap}>{i18n.t("image_tap_to_close")}</Text>
            </View>
          </Pressable>
        ) : null}

        {/* Scanner + prévisualisation + pied — masqués pendant l’analyse */}
        {!isProcessing ? (
        <View style={styles.overlay} pointerEvents="none">
          <View style={styles.scannerFrame}>
            {["TopLeft", "TopRight", "BottomLeft", "BottomRight"].map((pos) => (
              <CornerView key={pos} position={pos} />
            ))}
            <View style={styles.centerInstruction}>
              <Text style={styles.captureStepText}>
                {captureStep === 1 ? "Step 1/2: Ingredients" : "Step 2/2: Item"}
              </Text>
              <Text style={styles.centerInstructionText}>{getInstruction()}</Text>
            </View>
          </View>
        </View>
        ) : null}

        {!isProcessing ? (
        <View style={styles.previewStrip}>
          <View style={styles.savedShotsRow}>
            <View style={styles.savedShotCard}>
              {ingredientsPhoto ? (
                <>
                  <Image source={{ uri: ingredientsPhoto }} style={styles.captureThumb} />
                  <Pressable
                    onPress={() => {
                      setIngredientsPhoto(null);
                      setCaptureStep(1);
                    }}
                    style={styles.removeBadge}
                  >
                    <Ionicons name="close" size={12} color="#FFF" />
                  </Pressable>
                </>
              ) : (
                <View style={[styles.captureThumb, styles.captureThumbEmpty]} />
              )}
              <Text style={styles.savedShotLabel}>Ingredients</Text>
            </View>

            <View style={styles.savedShotCard}>
              {itemPhoto ? (
                <>
                  <Image source={{ uri: itemPhoto }} style={styles.captureThumb} />
                  <Pressable
                    onPress={() => {
                      setItemPhoto(null);
                      // After clearing item: if ingredients still exists, retake item (step 2); else start over at ingredients (step 1).
                      setCaptureStep(ingredientsPhoto ? 2 : 1);
                    }}
                    style={styles.removeBadge}
                  >
                    <Ionicons name="close" size={12} color="#FFF" />
                  </Pressable>
                </>
              ) : (
                <View style={[styles.captureThumb, styles.captureThumbEmpty]} />
              )}
              <Text style={styles.savedShotLabel}>Item</Text>
            </View>
          </View>

          {hasPendingPhotos || ingredientsPhoto || itemPhoto ? (
            <View style={styles.doneHintBadge}>
              <Ionicons name="checkmark-circle" size={16} color="#9EF0C8" />
              <Text style={styles.doneHintText}>{doneHintText}</Text>
            </View>
          ) : null}
        </View>
        ) : null}

        {!isProcessing ? (
        <View style={[styles.footerPanel, { backgroundColor: colors.card, paddingBottom: Math.max(insets.bottom, 12) }]}>
          <View style={styles.controlsRow}>
            <Pressable
              onPress={() => !isProcessing && !isSingleModeCaptureLocked && takePicture()}
              disabled={isBusy || isProcessing || isSingleModeCaptureLocked}
              style={[
                styles.captureOuter,
                (isBusy || isProcessing || isSingleModeCaptureLocked) && styles.captureDisabled,
              ]}
            >
              <LinearGradient
                colors={[colors.primary, colors.primary]}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={styles.captureGradient}
              >
                <MaterialCommunityIcons name="camera" size={36} color="#FFF" />
              </LinearGradient>
            </Pressable>

            <Pressable
              onPress={handleDone}
              style={[styles.doneButton, { backgroundColor: colors.primary }]}
            >
              <Text style={styles.doneButtonText}>Next</Text>
            </Pressable>
          </View>
        </View>
        ) : null}
      </View>

      <Modal
        visible={showHelpModal}
        transparent
        animationType="fade"
        onRequestClose={closeHelpModal}
      >
        <View style={[styles.helpModalBackdrop, { backgroundColor: "rgba(0,0,0,0.85)" }]}>
          <View style={[styles.helpModalContainer, { paddingTop: insets.top + 12 }]}>
            <Text style={[styles.helpModalTitle, { color: colors.foreground }]}>How it works</Text>

            <View style={styles.goodExampleWrap}>
              <Image
                source={require("../assets/assets/camerahelpcar.jpg")}
                style={styles.goodExampleImage}
              />
              <View style={styles.goodBadge}>
                <Ionicons name="checkmark" size={30} color="#FFF" />
              </View>
            </View>

            <Text style={[styles.goodExampleText, { color: colors.mutedForeground }]}>
              1) Take one picture of ingredients.{"\n"}
              2) Press Next.{"\n"}
              3) Take one picture of the item.{"\n"}
              4) Press Analyze.
            </Text>

            <Pressable
              style={[styles.helpContinueButton, { backgroundColor: colors.primary }]}
              onPress={closeHelpModal}
            >
              <Text style={[styles.helpContinueText, { color: colors.primaryForeground || "#FFF" }]}>Got it</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
      <ConfirmDialog
        visible={infoDialog.visible}
        title={infoDialog.title}
        message={infoDialog.message}
        cancelText={"OK"}
        onCancel={() => setInfoDialog({ visible: false, title: "", message: "" })}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  gateRoot: { flex: 1 },
  gateCloseBtn: { position: "absolute", left: 16, zIndex: 60, padding: 3 },
  gateCenterCol: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 28,
  },
  gateMessage: {
    fontSize: 17,
    lineHeight: 24,
    textAlign: "center",
    marginBottom: 22,
  },
  gateButton: {
    minWidth: 200,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: "center",
  },
  gateButtonText: {
    fontSize: 17,
    fontWeight: "700",
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 12,
    zIndex: 80,
  },
  errorBannerNotCar: {
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  errorBannerIcon: { marginRight: 10 },
  errorBannerText: { color: "#FFF", flex: 1, marginRight: 10, fontSize: 14 },
  errorBannerTextNotCar: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: "600",
  },
  cameraHeaderLogoWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 55,
  },
  cameraHeaderBadge: {
    backgroundColor: "rgba(255,255,255,0.96)",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 4,
  },
  profileBrandTitle: {
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: -0.2,
    color: "#111827",
  },
  analysisOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 90,
    paddingHorizontal: 24,
    backgroundColor: "transparent",
  },
  analysisLoadingBrandTitle: {
    fontSize: 28,
    fontWeight: "700",
    letterSpacing: -0.3,
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 18,
  },
  captureBusyWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 84,
    paddingHorizontal: 16,
  },
  captureBusyText: {
    color: "rgba(255,255,255,0.92)",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 8,
    textAlign: "center",
  },
  captureBusyTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.22)",
    overflow: "hidden",
    alignSelf: "center",
  },
  captureBusyBlob: {
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.95)",
  },
  notCarMessageCenter: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 85,
  },
  notCarMessageCard: {
    backgroundColor: "rgba(114, 47, 55, 0.95)",
    borderRadius: 20,
    paddingVertical: 24,
    paddingHorizontal: 28,
    maxWidth: "88%",
    alignItems: "center",
  },
  notCarMessageTitle: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
    lineHeight: 26,
  },
  notCarMessageHint: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 15,
    marginTop: 8,
    textAlign: "center",
  },
  notCarMessageTap: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 13,
    marginTop: 14,
  },
  cameraWrapper: { flex: 1 },
  closeButton: { position: "absolute", top: 16, left: 16, zIndex: 60, padding: 3 },
  topRightActions: {
    position: "absolute",
    top: 12,
    right: 10,
    zIndex: 70,
    flexDirection: "row",
    alignItems: "center",
  },
  topIconButton: {
    width: 26,
    height: 26,
    marginLeft: 9,
    justifyContent: "center",
    alignItems: "center",
  },
  overlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center' },
  scannerFrame: { width: 270, height: 270, borderWidth: 0, position: 'relative', justifyContent: "center", alignItems: "center" },
  centerInstruction: {
    width: "86%",
    alignItems: "center",
    paddingHorizontal: 8,
  },
  captureStepText: {
    color: "#FFFFFF",
    textAlign: "center",
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "700",
    marginBottom: 8,
    letterSpacing: 0.2,
  },
  centerInstructionText: {
    color: "rgba(255,255,255,0.72)",
    textAlign: "center",
    fontSize: 14,
    lineHeight: 19,
    fontWeight: "600",
    letterSpacing: 0.2,
    textShadowColor: "rgba(0,0,0,0.35)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },

  previewStrip: {
    position: "absolute",
    bottom: 158,
    left: 0,
    right: 0,
    zIndex: 90,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  savedShotsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  savedShotCard: {
    position: "relative",
    alignItems: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.35)",
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  savedShotLabel: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "700",
    marginTop: 4,
  },
  captureThumb: {
    width: 32,
    height: 32,
    borderRadius: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.7)",
  },
  captureThumbEmpty: {
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  captureFeedbackText: {
    color: "#FFF",
    fontSize: 13,
    fontWeight: "700",
  },
  multiPreviewRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.35)",
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  multiThumbWrap: {
    position: "relative",
    marginRight: 8,
  },
  multiPreviewThumb: {
    width: 38,
    height: 38,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.7)",
  },
  removeBadge: {
    position: "absolute",
    top: -5,
    right: -5,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "rgba(0,0,0,0.8)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.7)",
    justifyContent: "center",
    alignItems: "center",
  },
  doneHintBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.45)",
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  doneHintText: {
    marginLeft: 6,
    color: "#FFF",
    fontSize: 12,
    fontWeight: "700",
  },
  footerPanel: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    minHeight: 148,
    paddingTop: 8,
    paddingHorizontal: 14,
  },
  controlsRow: {
    position: "absolute",
    left: 14,
    right: 14,
    bottom: 6,
    height: 88,
    justifyContent: "center",
    alignItems: "center",
  },
  captureOuter: {
    width: 82,
    height: 82,
    borderRadius: 41,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 10,
  },
  captureGradient: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  captureDisabled: {
    opacity: 0.5,
  },
  doneButton: {
    position: "absolute",
    right: 0,
    minWidth: 86,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 12,
  },
  doneButtonText: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "700",
  },
  helpModalBackdrop: {
    flex: 1,
  },
  helpModalContainer: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 18,
    paddingBottom: 28,
  },
  helpModalTitle: {
    fontSize: 32,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 8,
  },
  goodExampleWrap: {
    marginTop: 34,
    width: 320,
    height: 180,
    borderRadius: 14,
    overflow: "hidden",
    position: "relative",
    borderWidth: 0,
  },
  goodExampleImage: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
  goodBadge: {
    position: "absolute",
    top: "15%",
    right: 2,
    marginTop: -24,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#1FD26F",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#FFFFFF",
    zIndex: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 5,
  },
  goodExampleText: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
    lineHeight: 24,
    paddingHorizontal: 8,
  },
  helpContinueButton: {
    marginTop: "auto",
    width: "92%",
    maxWidth: 380,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 12,
  },
  helpContinueText: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "700",
  },
});

export default memo(Identifier);
