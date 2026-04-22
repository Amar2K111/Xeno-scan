import AsyncStorage from '@react-native-async-storage/async-storage';
import { requestAppReview } from '../../utils/functions';

export const maybeRequestReview = async () => {
  try {
    const today = new Date().toDateString();

    const storedDate = await AsyncStorage.getItem("review_date");
    const storedCount = await AsyncStorage.getItem("review_count");

    let count = storedCount ? parseInt(storedCount) : 0;

    // Si on change de jour → reset compteur
    if (storedDate !== today) {
      count = 0;
    }

    // Si déjà affiché 2 fois aujourd'hui → stop
    if (count >= 1) {
      return;
    }

    // Incrémente et sauvegarde
    await AsyncStorage.setItem("review_date", today);
    await AsyncStorage.setItem("review_count", (count + 1).toString());

    requestAppReview();

  } catch (e) {
    console.log(e);
  }
};