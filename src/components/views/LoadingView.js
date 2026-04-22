import { useEffect, useRef } from "react";
import { Animated, Easing, Text, View } from "react-native";

const SCAN_WIDTH = 110;
const SCAN_HEIGHT = 3;
const TRAVEL_DISTANCE = 130;
const VERTICAL_BOB = 10;

export const LoadingComponent = ({ text }) => {
    const xAnim = useRef(new Animated.Value(-TRAVEL_DISTANCE / 2)).current;
    const yAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const horizontalLoop = Animated.loop(
            Animated.sequence([
                Animated.timing(xAnim, {
                    toValue: TRAVEL_DISTANCE / 2,
                    duration: 1400,
                    easing: Easing.linear,
                    useNativeDriver: true,
                }),
                Animated.timing(xAnim, {
                    toValue: -TRAVEL_DISTANCE / 2,
                    duration: 1400,
                    easing: Easing.linear,
                    useNativeDriver: true,
                }),
            ])
        );

        const verticalLoop = Animated.loop(
            Animated.sequence([
                Animated.timing(yAnim, {
                    toValue: -VERTICAL_BOB,
                    duration: 650,
                    easing: Easing.inOut(Easing.quad),
                    useNativeDriver: true,
                }),
                Animated.timing(yAnim, {
                    toValue: VERTICAL_BOB,
                    duration: 650,
                    easing: Easing.inOut(Easing.quad),
                    useNativeDriver: true,
                }),
            ])
        );

        horizontalLoop.start();
        verticalLoop.start();

        return () => {
            horizontalLoop.stop();
            verticalLoop.stop();
        };
    }, [xAnim, yAnim]);

    return (
        <View className="flex-1 justify-center items-center bg-light-background dark:bg-dark-background">
            <View className="w-44 h-12 justify-center items-center overflow-hidden">
                <Animated.View
                    style={{
                        width: SCAN_WIDTH,
                        height: SCAN_HEIGHT,
                        borderRadius: 999,
                        backgroundColor: "#ff1a1a",
                        shadowColor: "#ff1a1a",
                        shadowOffset: { width: 0, height: 0 },
                        shadowOpacity: 0.9,
                        shadowRadius: 6,
                        elevation: 7,
                        transform: [{ translateX: xAnim }, { translateY: yAnim }],
                    }}
                />
            </View>
            <Text className="text-light-text dark:text-dark-text mt-4 text-lg">
                {text}
            </Text>
        </View>
    );
};