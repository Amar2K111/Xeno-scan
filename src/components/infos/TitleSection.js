import { StyleSheet, Text } from "react-native"

export const TitleSection = ({text}) => {
    return (
        <Text style={styles.title}>{text}</Text>
    )
}

const styles = StyleSheet.create({
    title: {
        marginTop: 30,
        marginBottom: 10,
        paddingLeft: 15,
        fontSize: 22,
        fontWeight: "500"
    }
})