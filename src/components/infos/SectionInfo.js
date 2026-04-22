import { StyleSheet, View } from "react-native";

export const SectionInfo = ({children}) => {
    return (
        <View style={styles.contentContainer}>
            {children}
        </View>
    )
}

const styles = StyleSheet.create({
    contentContainer: {
        backgroundColor: "white"
    }
})