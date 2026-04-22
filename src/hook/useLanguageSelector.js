import { useState } from 'react';
import { useTranslation } from '../context/TranslationContext'; 
import { languages } from '../../utils/language';

/**
 * Hook personnalisé pour gérer l'état et les actions liées au sélecteur de langue.
 */
export const useLanguageSelector = () => {
    const {
        targetLanguage,
        defaultLang,
        changeTargetLanguage,
    } = useTranslation();
    
    const [modalVisible, setModalVisible] = useState(false);

    const getLanguageData = (code) => {
        return languages.find((l) => l.code === code);
      };
      
    const targetData = getLanguageData(targetLanguage);
    
    // Fonction pour ouvrir la modal
    const openLanguageModal = () => {
        setModalVisible(true);
    };

    // Fonction pour fermer la modal
    const closeLanguageModal = () => {
        setModalVisible(false);
    };

    // Gère la sélection de langue et ferme la modal
    const handleLanguageSelect = (code) => {
        changeTargetLanguage(code);
        closeLanguageModal();
    };

    return {
        // État et données
        modalVisible,
        targetLanguage,
        defaultLang,
        targetData,
        openLanguageModal,
        closeLanguageModal,
        handleLanguageSelect
    };
};