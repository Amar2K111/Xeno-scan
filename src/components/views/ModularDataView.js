import { useState, useRef, useCallback } from "react";
import { View, ScrollView, StyleSheet } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { useTranslation } from "../../context/TranslationContext";
import { useI18n } from "../../hook/usei18n";
import { ImageHeader } from "../infos/ImageHeader";
import { TitleInfo } from "../infos/TitleInfo";
import { NavigationBarInfo } from "../infos/NavigationBarInfo";
import { SectionInfo } from "../infos/SectionInfo";
import { TitleSection } from "../infos/TitleSection";
import { SectionChildren } from "../infos/SectionChildren";
import { buildMarketStatusDisplay } from "../../../utils/marketStatus";

export const ModularDataView = ({
  jsonData,
  imageUri,
  title,
  isFavorite,
  onToggleFavorite,
  imageSize,
  rarity = "common",
}) => {
  const { colors } = useTheme();
  const { targetLanguage } = useTranslation();
  const i18n = useI18n(targetLanguage);

  const scrollRef = useRef(null);
  const itemPositions = useRef({});
  const shortcutBarY = useRef(0);
  const [showStickyBar, setShowStickyBar] = useState(false);

  const dataEntries = [
    i18n.t("modulardata_identity"),
    i18n.t("modulardata_powertrain"),
    i18n.t("modulardata_performance"),
    i18n.t("modulardata_efficiency"),
    i18n.t("modulardata_tech_interior"),
    i18n.t("modulardata_buying_guide"),
  ];
  const [activeShortcut, setActiveShortcut] = useState(dataEntries[0]);

  const estimatedPrice =
    jsonData?.identity_price ||
    jsonData?.estimated_price ||
    jsonData?.additional_information?.estimated_price ||
    jsonData?.essential_info?.estimated_price;

  const scrollToSection = (key) => {
    setActiveShortcut(key);
    if (key === dataEntries[0]) {
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }
    const yPos = itemPositions.current[key];
    if (yPos !== undefined) {
      scrollRef.current?.scrollTo({
        y: yPos + 400,
        animated: true,
      });
    }
  };

  const handleLayout = (key, event) => {
    itemPositions.current[key] = event.nativeEvent.layout.y;
  };

  const onScroll = useCallback((e) => {
    const y = e.nativeEvent.contentOffset.y;
    setShowStickyBar(y >= shortcutBarY.current - 2);
  }, []);

  const onShortcutBarLayout = useCallback((e) => {
    shortcutBarY.current = e.nativeEvent.layout.y;
  }, []);

  const displayTitle =
    title ||
    `${jsonData?.identity_brand || jsonData?.brand || ""} ${jsonData?.identity_model || jsonData?.model || ""}`.trim() ||
    "Unknown";
  const displayBrand = jsonData?.identity_brand || jsonData?.brand;
  const displayYear =
    jsonData?.identity_year ?? jsonData?.year_of_manufacture ?? "";

  return (
    <View style={[styles.mainContainer, { backgroundColor: colors.background }]}>
      {showStickyBar && (
        <View style={[styles.stickyBarOverlay, { backgroundColor: colors.card }]}>
          <View style={styles.stickyBarOverlayInner}>
            <NavigationBarInfo
              dataEntries={dataEntries}
              activeShortcut={activeShortcut}
              scrollToSection={scrollToSection}
              rarity={rarity}
            />
          </View>
        </View>
      )}
      <ScrollView
        ref={scrollRef}
        style={styles.flex1}
        stickyHeaderIndices={[2]}
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollPadding}
      >
        <ImageHeader imageUri={imageUri} />

        <TitleInfo
          title={displayTitle}
          brand={displayBrand}
          year_of_manufacture={displayYear}
          rarity={rarity}
          estimated_price={estimatedPrice}
        />

        <View
          style={[styles.containerTitleNav, { backgroundColor: colors.card }]}
          onLayout={onShortcutBarLayout}
        >
          <NavigationBarInfo
            dataEntries={dataEntries}
            activeShortcut={activeShortcut}
            scrollToSection={scrollToSection}
            rarity={rarity}
          />
        </View>

        <View style={styles.containerSection}>
          {/* SECTION 1 : Identity */}
          <View
            onLayout={(e) => handleLayout(dataEntries[0], e)}
            style={styles.sectionGroup}
          >
            <SectionInfo>
              <View
                style={[
                  styles.containerSectionChildren,
                  { backgroundColor: colors.background },
                ]}
              >
                <SectionChildren
                  title={i18n.t("modulardata_presentation") || "Présentation"}
                  icon="information-outline"
                  info={jsonData?.identity_content}
                  rarity={rarity}
                />
                <SectionChildren
                  title={i18n.t("modulardata_identity_label") || "Identité"}
                  icon="card-account-details-outline"
                  list={[
                    {
                      key: i18n.t("modulardata_brand") || "Marque",
                      value:
                        jsonData?.identity_brand || jsonData?.brand || "",
                    },
                    {
                      key: i18n.t("modulardata_model") || "Modèle",
                      value:
                        jsonData?.identity_model || jsonData?.model || "",
                    },
                    {
                      key: i18n.t("modulardata_year") || "Année",
                      value:
                        String(
                          jsonData?.identity_year ??
                            jsonData?.year_of_manufacture ??
                            ""
                        ),
                    },
                  ]}
                  rarity={rarity}
                />
                <SectionChildren
                  title={i18n.t("modulardata_market") || "Marché"}
                  icon="tag-outline"
                  list={[
                    {
                      key: i18n.t("modulardata_price") || "Prix",
                      value:
                        jsonData?.identity_price ||
                        jsonData?.estimated_price ||
                        "",
                    },
                    {
                      key: i18n.t("modulardata_status") || "Statut",
                      value: buildMarketStatusDisplay(i18n.t, {
                        identity_status: jsonData?.identity_status,
                        identity_limited_production:
                          jsonData?.identity_limited_production,
                        rarity,
                        identity_price: jsonData?.identity_price,
                        estimated_price:
                          jsonData?.estimated_price ?? jsonData?.identity_price,
                      }),
                    },
                    {
                      key: i18n.t("modulardata_body") || "Carrosserie",
                      value: jsonData?.identity_carrosserie || "",
                    },
                  ]}
                  rarity={rarity}
                />
              </View>
            </SectionInfo>
          </View>

          {/* SECTION 2 : Powertrain */}
          <View
            onLayout={(e) => handleLayout(dataEntries[1], e)}
            style={styles.sectionGroup}
          >
            <TitleSection text={dataEntries[1]} />
            <SectionInfo>
              <View
                style={[
                  styles.containerSectionChildren,
                  { backgroundColor: colors.background },
                ]}
              >
                <SectionChildren
                  title={i18n.t("modulardata_mechanical") || "Mécanique"}
                  icon="engine-outline"
                  list={[
                    {
                      key: i18n.t("modulardata_engine") || "Moteur",
                      value: jsonData?.powertrain_moteur || "",
                    },
                    {
                      key: i18n.t("modulardata_power") || "Puissance",
                      value: jsonData?.powertrain_puissance || "",
                    },
                    {
                      key: i18n.t("modulardata_torque") || "Couple",
                      value: jsonData?.powertrain_couple || "",
                    },
                  ]}
                  rarity={rarity}
                />
                <SectionChildren
                  title={i18n.t("modulardata_transmission") || "Transmission"}
                  icon="cog-outline"
                  list={[
                    {
                      key: i18n.t("modulardata_transmission") || "Transmission",
                      value: jsonData?.powertrain_transmission || "",
                    },
                    {
                      key: i18n.t("modulardata_drivetrain") || "Motricité",
                      value: jsonData?.powertrain_motricite || "",
                    },
                  ]}
                  rarity={rarity}
                />
                <SectionChildren
                  title={i18n.t("modulardata_analysis") || "Analyse"}
                  icon="clipboard-text-outline"
                  info={jsonData?.powertrain_content_1}
                  rarity={rarity}
                />
                <SectionChildren
                  title={i18n.t("modulardata_expert_note") || "Note Expert"}
                  icon="shield-check-outline"
                  info={jsonData?.powertrain_content_2}
                  rarity={rarity}
                />
              </View>
            </SectionInfo>
          </View>

          {/* SECTION 3 : Performance */}
          <View
            onLayout={(e) => handleLayout(dataEntries[2], e)}
            style={styles.sectionGroup}
          >
            <TitleSection text={dataEntries[2]} />
            <SectionInfo>
              <View
                style={[
                  styles.containerSectionChildren,
                  { backgroundColor: colors.background },
                ]}
              >
                <SectionChildren
                  title={i18n.t("modulardata_performances") || "Performances"}
                  icon="speedometer"
                  list={[
                    {
                      key: "0-100 km/h",
                      value: jsonData?.performance_0_100 || "",
                    },
                    {
                      key: i18n.t("modulardata_top_speed") || "Vitesse Max",
                      value: jsonData?.performance_vitesse_max || "",
                    },
                    {
                      key: i18n.t("modulardata_chassis") || "Châssis",
                      value: jsonData?.performance_chassis || "",
                    },
                    {
                      key: i18n.t("modulardata_direction") || "Direction",
                      value: jsonData?.performance_direction || "",
                    },
                  ]}
                  rarity={rarity}
                />
                <SectionChildren
                  title={
                    i18n.t("modulardata_road_feel") || "Ressenti Route"
                  }
                  icon="road-variant"
                  info={jsonData?.performance_content_1}
                  rarity={rarity}
                />
                <SectionChildren
                  title={i18n.t("modulardata_verdict") || "Verdict"}
                  icon="gauge-full"
                  info={jsonData?.performance_content_2}
                  rarity={rarity}
                />
              </View>
            </SectionInfo>
          </View>

          {/* SECTION 4 : Efficiency */}
          <View
            onLayout={(e) => handleLayout(dataEntries[3], e)}
            style={styles.sectionGroup}
          >
            <TitleSection text={dataEntries[3]} />
            <SectionInfo>
              <View
                style={[
                  styles.containerSectionChildren,
                  { backgroundColor: colors.background },
                ]}
              >
                <SectionChildren
                  title={i18n.t("modulardata_efficiency") || "Efficience"}
                  icon="gas-station"
                  list={[
                    {
                      key: i18n.t("modulardata_consumption") || "Conso. mixte",
                      value: jsonData?.efficiency_conso || "",
                    },
                    {
                      key: i18n.t("modulardata_weight") || "Poids",
                      value: jsonData?.efficiency_poids || "",
                    },
                    {
                      key: "CO2",
                      value: jsonData?.efficiency_c02 || "",
                    },
                    {
                      key: "Crit'Air",
                      value: jsonData?.efficiency_critair || "",
                    },
                  ]}
                  rarity={rarity}
                />
                <SectionChildren
                  title={i18n.t("modulardata_eco_analysis") || "Analyse Éco"}
                  icon="cash-multiple"
                  info={jsonData?.efficiency_content_1}
                  rarity={rarity}
                />
                <SectionChildren
                  title={i18n.t("modulardata_tip") || "Conseil"}
                  icon="lightbulb-outline"
                  info={jsonData?.efficiency_content_2}
                  rarity={rarity}
                />
              </View>
            </SectionInfo>
          </View>

          {/* SECTION 5 : Tech Interior */}
          <View
            onLayout={(e) => handleLayout(dataEntries[4], e)}
            style={styles.sectionGroup}
          >
            <TitleSection text={dataEntries[4]} />
            <SectionInfo>
              <View
                style={[
                  styles.containerSectionChildren,
                  { backgroundColor: colors.background },
                ]}
              >
                <SectionChildren
                  title={i18n.t("modulardata_infotainment") || "Infotainment"}
                  icon="radio"
                  list={[
                    {
                      key: i18n.t("modulardata_infotainment") || "Système",
                      value: jsonData?.tech_interior_infotainment || "",
                    },
                    {
                      key: i18n.t("modulardata_lighting") || "Éclairage",
                      value: jsonData?.tech_interior_eclairage || "",
                    },
                    {
                      key: i18n.t("modulardata_safety") || "Sécurité",
                      value: jsonData?.tech_interior_securite || "",
                    },
                    {
                      key: i18n.t("modulardata_aids") || "Aides",
                      value: jsonData?.tech_interior_aides || "",
                    },
                  ]}
                  rarity={rarity}
                />
                <SectionChildren
                  title={i18n.t("modulardata_analysis") || "Analyse"}
                  icon="clipboard-text-outline"
                  info={jsonData?.tech_interior_content_1}
                  rarity={rarity}
                />
                <SectionChildren
                  title={i18n.t("modulardata_ergonomics") || "Ergonomie"}
                  icon="hand-back-right-outline"
                  info={jsonData?.tech_interior_content_2}
                  rarity={rarity}
                />
              </View>
            </SectionInfo>
          </View>

          {/* SECTION 6 : Buying Guide */}
          <View
            onLayout={(e) => handleLayout(dataEntries[5], e)}
            style={styles.sectionGroup}
          >
            <TitleSection text={dataEntries[5]} />
            <SectionInfo>
              <View
                style={[
                  styles.containerSectionChildren,
                  { backgroundColor: colors.background },
                ]}
              >
                <SectionChildren
                  title={i18n.t("modulardata_target") || "Cible"}
                  icon="account-group-outline"
                  list={[
                    {
                      key: i18n.t("modulardata_target") || "Cible",
                      value: jsonData?.buying_guide_cible || "",
                    },
                    {
                      key: i18n.t("modulardata_strength") || "Atout",
                      value: jsonData?.buying_guide_atout || "",
                    },
                    {
                      key: i18n.t("modulardata_alternatives") || "Alternatives",
                      value: jsonData?.buying_guide_alternat || "",
                    },
                  ]}
                  rarity={rarity}
                />
                <SectionChildren
                  title={i18n.t("modulardata_profile") || "Profil type"}
                  icon="account-outline"
                  info={jsonData?.buying_guide_content_1}
                  rarity={rarity}
                />
                <SectionChildren
                  title={i18n.t("modulardata_expert_verdict") || "Verdict expert"}
                  icon="shield-check-outline"
                  info={jsonData?.buying_guide_content_2}
                  rarity={rarity}
                />
              </View>
            </SectionInfo>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  mainContainer: { flex: 1 },
  stickyBarOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    elevation: 2,
  },
  stickyBarOverlayInner: {
    width: "100%",
  },
  containerTitleNav: {
    marginTop: 10,
    zIndex: 10,
    elevation: 0,
  },
  scrollPadding: {
    paddingBottom: 40,
  },
  containerSection: {
    flex: 1,
    zIndex: 0,
    elevation: 0,
  },
  sectionGroup: {
    marginBottom: 20,
  },
  containerSectionChildren: {
    flex: 1,
    gap: 10,
  },
});
