// hooks/useCameraActions.js
import { useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Alert } from 'react-native';

export const useCameraActions = () => {
  const [permission, requestPermission] = useCameraPermissions();
  const [capturedImage, setCapturedImage] = useState(null);
  const [cameraRef, setCameraRef] = useState(null);
  const [facing, setFacing] = useState("back");
  const [isBusy, setIsBusy] = useState(false);

  const takePicture = async () => {
    if (!cameraRef || isBusy) return;
    setIsBusy(true);
    try {
      const photo = await cameraRef.takePictureAsync({
        quality: 1,          // réduit la taille → plus rapide
        skipProcessing: true,  // évite les traitements → instantané
      });
      setCapturedImage(photo.uri);
    } catch (err) {
      console.error("Photo error:", err);
      Alert.alert("Error", "Unable to take the photo");
    } finally {
      setIsBusy(false);
    }
  };

  const openGallery = async () => {
    if(isBusy) return;
    setIsBusy(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 1,
      });
      if (!result.canceled) {
        setCapturedImage(result.assets[0].uri);
      }
    } catch (err) {
      console.error("Gallery error:", err);
      Alert.alert("Error", "Unable to access the gallery");
    } finally {
      setIsBusy(false);
    }
  };

  return {
    permission,
    requestPermission,
    capturedImage,
    cameraRef,
    setCameraRef,
    facing,
    takePicture,
    openGallery,
    toggleCameraFacing: () => setFacing(f => (f === "back" ? "front" : "back")),
    resetImage: () => setCapturedImage(null),
    isBusy
  };
};
