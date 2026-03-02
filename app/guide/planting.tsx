import React from 'react';
import { StyleSheet, ScrollView, View, Text, TouchableOpacity, Image } from 'react-native';
import { Stack } from 'expo-router';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import FontAwesome from '@expo/vector-icons/FontAwesome';

export default function PlantingGuideScreen() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];

    return (
        <>
            <Stack.Screen options={{ title: 'Growing Maize' }} />
            <ScrollView style={[styles.container, { backgroundColor: theme.background }]} contentContainerStyle={styles.contentContainer}>

                {/* Course Overview */}
                <View style={[styles.overviewCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                    <Text style={[styles.courseTitle, { color: theme.text }]}>Maize Lifecycle Guide</Text>
                    <Text style={{ color: theme.tabIconDefault, marginBottom: 12 }}>Full sequence from seed to market</Text>
                    <View style={{ height: 6, backgroundColor: theme.border, borderRadius: 3, marginBottom: 8 }}>
                        <View style={{ height: 6, backgroundColor: theme.primary, width: '40%', borderRadius: 3 }} />
                    </View>
                    <Text style={{ fontSize: 12, color: theme.primary }}>2 of 5 stages completed</Text>
                </View>

                <Text style={[styles.sectionHeader, { color: theme.text }]}>Farming Stages</Text>

                <GuideStep
                    number={1}
                    title="Land Preparation"
                    content="Clear existing vegetation and till soil to a depth of 20cm. Ensure proper drainage channels. For sandy loam soils, avoid over-tilling."
                    theme={theme}
                    completed
                />
                <GuideStep
                    number={2}
                    title="Planting"
                    content="Sow seeds 2-3cm deep with 25cm spacing. Time planting with the start of the first rains."
                    theme={theme}
                    completed
                />
                <GuideStep
                    number={3}
                    title="Weeding"
                    content="First weeding should be done 2-3 weeks after emergence. Maintain weed-free zones around roots."
                    theme={theme}
                    active
                />
                <GuideStep
                    number={4}
                    title="Fertilizing"
                    content="Apply NPK fertilizer or well-rotted manure during the knee-high growth stage for maximum yield."
                    theme={theme}
                />
                <GuideStep
                    number={5}
                    title="Harvesting"
                    content="Harvest when husks turn brown and grain moisture is low. Store in dry, ventilated silos."
                    theme={theme}
                />

                <TouchableOpacity style={[styles.helpButton, { backgroundColor: theme.secondary }]}>
                    <FontAwesome name="comments" size={20} color="#000" style={{ marginRight: 12 }} />
                    <Text style={{ fontWeight: 'bold' }}>Discuss in Community</Text>
                </TouchableOpacity>

            </ScrollView>
        </>
    );
}

function GuideStep({ number, title, content, theme, completed, active }: { number: number, title: string, content: string, theme: any, completed?: boolean, active?: boolean }) {
    return (
        <View style={styles.stepContainer}>
            <View style={styles.timelineColumn}>
                <View style={[
                    styles.stepCircle,
                    {
                        backgroundColor: completed || active ? theme.primary : theme.border,
                        borderColor: active ? theme.primary : 'transparent',
                        borderWidth: active ? 4 : 0
                    }
                ]}>
                    <Text style={{ color: completed || active ? '#fff' : theme.tabIconDefault, fontWeight: 'bold' }}>{number}</Text>
                </View>
                {number !== 5 && <View style={[styles.stepLine, { backgroundColor: completed ? theme.primary : theme.border }]} />}
            </View>
            <View style={[styles.stepContent, { opacity: completed || active ? 1 : 0.5 }]}>
                <Text style={[styles.stepTitle, { color: theme.text }]}>{title}</Text>
                <Text style={[styles.stepText, { color: theme.text }]}>{content}</Text>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    contentContainer: {
        padding: 20,
    },
    overviewCard: {
        padding: 20,
        borderRadius: 12,
        borderWidth: 1,
        marginBottom: 32,
    },
    courseTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    sectionHeader: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    stepContainer: {
        flexDirection: 'row',
    },
    timelineColumn: {
        alignItems: 'center',
        marginRight: 16,
        width: 32,
    },
    stepCircle: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 4,
        zIndex: 1,
    },
    stepLine: {
        width: 2,
        flex: 1,
        marginBottom: 4,
    },
    stepContent: {
        flex: 1,
        paddingBottom: 32,
    },
    stepTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
        marginTop: 4,
    },
    stepText: {
        lineHeight: 20,
    },
    helpButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 12,
        marginTop: 8,
        marginBottom: 20,
    },
});
