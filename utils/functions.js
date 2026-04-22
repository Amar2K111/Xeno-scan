import { Clipboard, Alert } from "react-native";
import * as Sharing from 'expo-sharing';
import * as Linking from 'expo-linking';
import * as FileSystem from 'expo-file-system/legacy';
import * as DocumentPicker from 'expo-document-picker';
import { brands } from "../contants/brands";
import { rarityColors, rarityPoints } from "../contants/rarity";
import * as SecureStore from 'expo-secure-store';
import uuid from 'react-native-uuid';
import InAppReview from 'react-native-in-app-review';

export const copyToClipboard = (text, t) => {
    Clipboard.setString(text);
    const title = t ? t("copy_title") : "Copied";
    const message = t ? t("copy_message") : "The text has been copied to the clipboard!";
    Alert.alert(title, message);
};

export const safeParseJson = (text) => {
    try {
        return JSON.parse(text);
    } catch {
        return null;
    }
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const handleSendTo = (
  email = "codinghubstudio@gmail.com",
  subject = "Support Request - Xeno Scan",
  body = "Hello, I need help with...") => {
    const url = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    Linking.openURL(url).catch(err => console.error('Error opening email client', err));
  };

export const handleExportData = async (data, t) => {
  try {
    const jsonTasks = JSON.stringify(data, null, 2);
    const fileUri = `${FileSystem.documentDirectory}carai_${Date.now()}.json`;

    await FileSystem.writeAsStringAsync(fileUri, jsonTasks);

    await Sharing.shareAsync(fileUri);

    const successTitle = t ? t("export_success_title") : "Success";
    const successMessage = t ? t("export_success_message") : "Data have been exported successfully!";
    Alert.alert(successTitle, successMessage);
  } catch (error) {
    console.log("error");
    const errorTitle = t ? t("export_error_title") : "Error";
    const errorMessage = t ? t("export_error_message") : "An error has occurred during export";
    Alert.alert(errorTitle, errorMessage);
  }
};

export const handleImportTasks = async () => {
  try {
    const result = await DocumentPicker.getDocumentAsync({ type: "application/json" });
    if (result.canceled) return;

    const fileUri = result.assets[0].uri;
    const content = await FileSystem.readAsStringAsync(fileUri);
    
    const importedTasks = JSON.parse(content);
    return importedTasks;

  } catch (error) {
    return null;
  }
};

export const getFileBase64 = async (fileUri, t) => {
  try {
    const fileInfo = await FileSystem.getInfoAsync(fileUri);
    if (!fileInfo.exists) {
      const msg = t ? t("file_not_found") : "The file does not exist";
      throw new Error(msg);
    }
    
    const base64Content = await FileSystem.readAsStringAsync(fileUri, {
      encoding: FileSystem.EncodingType.Base64
    });
    
    return base64Content;
  } catch (error) {
    console.error("Erreur lors de la lecture du fichier:", error);
    throw error;
  }
};

export const saveBase64ToFile = async (base64Content, fileName = null, t) => {
  try {
    const fileNameToUse = fileName || `carai_fileexport_${Date.now()}.jpeg`;
    const filePath = `${FileSystem.documentDirectory}${fileNameToUse}`;

    await FileSystem.writeAsStringAsync(filePath, base64Content, {
      encoding: FileSystem.EncodingType.Base64
    });

    const fileInfo = await FileSystem.getInfoAsync(filePath);
    if (!fileInfo.exists) {
      const msg = t ? t("file_creation_failed") : "Failed to create the file";
      throw new Error(msg);
    }
    
    return {
      uri: filePath,
      fileInfo: fileInfo
    };
  } catch (error) {
    console.error("Erreur lors de l'enregistrement du fichier:", error);
    throw error;
  }
};

export const capitalizeWords = (str) => {
  return str
    .toLowerCase()
    .split(" ")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export const getRarityByBrand = (brand) => {
  const brandInfo = brands.find(
    (b) => b.name.toLowerCase() === brand?.toLowerCase()
  );

  return brandInfo?.rarity || "common";
};

export const getPointByBrand = (brand) => {
  const brandInfo = brands.find(
    (b) => b.name.toLowerCase() === brand?.toLowerCase()
  );

  return rarityPoints[brandInfo?.rarity || "common"];
};

export const getColorByBrand = (brand) => {
  const brandInfo = brands.find(
    (b) => b.name.toLowerCase() === brand?.toLowerCase()
  );

  console.log(brandInfo);
  return brandInfo ? rarityColors[brandInfo.rarity] : rarityColors["common"];
};

export const getBrandNamesByRarity = (rarity) => {
    if (!rarity) return brands.map(b => b.name); // retourne tous les noms si pas de filtre
    return brands
        .filter(brand => brand.rarity.toLowerCase() === rarity.toLowerCase())
        .map(brand => brand.name);
};

export const formatNumber = (num) => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1).replace(/\.0$/, '') + "M";
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1).replace(/\.0$/, '') + "k";
  }
  return num.toString();
};

export const removeAccents = (str) => {
  return str
    .normalize("NFD")              // décompose les lettres accentuées
    .replace(/[\u0300-\u036f]/g, ""); // supprime les diacritiques (accents)
};

export const getFileSize = async (uri) => { 
  const info = await FileSystem.getInfoAsync(uri); 
  return info.size; 
}; 

export const formatFieldName = (key) => {
  return key
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

export const formatTabName = (key) => {
  return key
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

export const openTermsOfUse = () => {
  Linking.openURL('https://qodam.com/terms')
}

export const openPrivacyPolicy = () => {
  Linking.openURL('https://qodam.com/privacy')
}


export const getOrCreateAppUserID = async () => {
  // 1️⃣ Vérifie si un ID est déjà stocké
  let id = await SecureStore.getItemAsync("app_user_id");

  // 2️⃣ Si pas trouvé, on en crée un nouveau
  if (!id) {
    id = uuid.v4(); // ex: "d3f9c4e2-1234-5678-9abc-1234567890ab"
    await SecureStore.setItemAsync("app_user_id", id);
  }

  // 3️⃣ Retourne l'ID
  return id;
}


export const requestAppReview = () => {
  if (InAppReview.isAvailable()) {
    InAppReview.RequestInAppReview()
      .then((hasFlowFinishedSuccessfully) => {
        console.log("Popup affichée ?", hasFlowFinishedSuccessfully);
      });
  }
};