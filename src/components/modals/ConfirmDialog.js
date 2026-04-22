import React from "react";
import { Modal, Pressable, Text, View, StyleSheet } from "react-native";
import { useTheme } from "../../context/ThemeContext";

/**
 * Dialog de confirmation aligné avec le thème de l'app.
 * - confirmText optionnel : si absent, un seul bouton "OK" (cancelText) est affiché.
 * - destructive : style rouge pour le bouton de confirmation.
 */
const ConfirmDialog = ({
  visible,
  title,
  message,
  cancelText,
  confirmText,
  onCancel,
  onConfirm,
  destructive = false,
}) => {
  const { colors } = useTheme();
  const isConfirmOnly =
    confirmText == null || String(confirmText).trim() === "";

  const handleCancel = () => {
    onCancel?.();
  };

  const handleConfirm = () => {
    if (isConfirmOnly) {
      onCancel?.();
    } else {
      onConfirm?.();
    }
  };

  const confirmBg = destructive ? (colors.error || "#dc3545") : colors.primary;
  const confirmFg = colors.primaryForeground || "#ffffff";

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleCancel}
    >
      <Pressable style={styles.backdrop} onPress={handleCancel}>
        <Pressable
          style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={(e) => e.stopPropagation()}
        >
          {title ? (
            <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={2}>
              {title}
            </Text>
          ) : null}
          {message ? (
            <Text style={[styles.message, { color: colors.mutedForeground }]} numberOfLines={6}>
              {message}
            </Text>
          ) : null}
          <View style={styles.actions}>
            {!isConfirmOnly && (
              <Pressable
                style={[styles.button, styles.buttonCancel, { borderColor: colors.border }]}
                onPress={handleCancel}
              >
                <Text style={[styles.buttonCancelText, { color: colors.foreground }]}>
                  {cancelText}
                </Text>
              </Pressable>
            )}
            <Pressable
              style={[styles.button, styles.buttonConfirm, { backgroundColor: confirmBg }]}
              onPress={handleConfirm}
            >
              <Text style={[styles.buttonConfirmText, { color: confirmFg }]}>
                {isConfirmOnly ? (cancelText || "OK") : confirmText}
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  card: {
    width: "100%",
    maxWidth: 340,
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 8,
    textAlign: "center",
  },
  message: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 20,
    textAlign: "center",
  },
  actions: {
    flexDirection: "row",
    gap: 12,
    justifyContent: "flex-end",
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    minWidth: 100,
    alignItems: "center",
  },
  buttonCancel: {
    backgroundColor: "transparent",
    borderWidth: 1,
  },
  buttonCancelText: {
    fontSize: 16,
    fontWeight: "600",
  },
  buttonConfirm: {
    flex: 1,
  },
  buttonConfirmText: {
    fontSize: 16,
    fontWeight: "600",
  },
});

export default ConfirmDialog;
