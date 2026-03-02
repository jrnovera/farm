import { useColorScheme } from '@/components/useColorScheme';
import { Colors } from '@/constants/Colors';
import { auth } from '@/lib/firebase';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { router } from 'expo-router';
import { signOut } from 'firebase/auth';
import React from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';

export default function SettingsScreen() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];
    const handleLogout = async () => {
        try {
            await signOut(auth);
            Alert.alert('Signed out', 'You have been signed out.');
            router.replace('/(auth)/login');
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Unable to sign out. Please try again.';
            Alert.alert('Sign out error', message);
        }
    };

    return (
        <ScrollView style={[styles.container, { backgroundColor: theme.background }]} contentContainerStyle={styles.contentContainer}>

            {/* Profile Header */}
            <View style={{ alignItems: 'center', marginBottom: 32 }}>
                <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: theme.border, marginBottom: 12 }} />
                <Text style={{ fontSize: 20, fontWeight: 'bold', color: theme.text }}>Kofi Mensah</Text>
                <Text style={{ color: theme.tabIconDefault }}>kofi.mensah@farmmail.com</Text>
            </View>

            {/* Notifications Section */}
            <View style={styles.section}>
                <Text style={[styles.sectionHeader, { color: theme.primary }]}>NOTIFICATIONS</Text>
                <View style={[styles.row, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
                    <View style={{ flex: 1 }}>
                        <Text style={[styles.rowTitle, { color: theme.text }]}>Market Alerts</Text>
                        <Text style={[styles.rowSubtitle, { color: theme.tabIconDefault }]}>Price drops and new products nearby</Text>
                    </View>
                    <Switch value={true} trackColor={{ false: '#767577', true: theme.primary }} />
                </View>
                <View style={[styles.row, { backgroundColor: theme.card, borderBottomColor: theme.border, borderBottomWidth: 0 }]}>
                    <View style={{ flex: 1 }}>
                        <Text style={[styles.rowTitle, { color: theme.text }]}>Tutorial Reminders</Text>
                        <Text style={[styles.rowSubtitle, { color: theme.tabIconDefault }]}>New farming techniques and videos</Text>
                    </View>
                    <Switch value={false} trackColor={{ false: '#767577', true: theme.primary }} />
                </View>
            </View>

            {/* Region Section */}
            <View style={styles.section}>
                <Text style={[styles.sectionHeader, { color: theme.primary }]}>REGION & LANGUAGE</Text>
                <SettingsLink title="Language" value="English" theme={theme} />
                <View style={{ height: 1, backgroundColor: theme.border }} />
                <SettingsLink title="Currency" value="NGN (₦)" theme={theme} />
            </View>

            {/* Support Section */}
            <View style={styles.section}>
                <Text style={[styles.sectionHeader, { color: theme.primary }]}>SUPPORT</Text>
                <SettingsLink title="Help Center & FAQ" theme={theme} />
                <View style={{ height: 1, backgroundColor: theme.border }} />
                <SettingsLink title="Contact Moderator" theme={theme} />
                <View style={{ height: 1, backgroundColor: theme.border, marginTop: 8 }} />
                <TouchableOpacity onPress={handleLogout} style={[styles.row, { justifyContent: 'center', backgroundColor: theme.card }]}> 
                    <Text style={[styles.rowTitle, { color: theme.tertiary }]}>Log Out</Text>
                </TouchableOpacity>
            </View>

            <Text style={{ textAlign: 'center', color: theme.tabIconDefault, marginTop: 24 }}>Ver 2.4.0 (A-102)</Text>

        </ScrollView>
    );
}

function SettingsLink({ title, value, theme }: { title: string, value?: string, theme: any }) {
    return (
        <TouchableOpacity style={[styles.row, { backgroundColor: theme.card }]}>
            <Text style={[styles.rowTitle, { color: theme.text }]}>{title}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                {value && <Text style={{ color: theme.tabIconDefault, marginRight: 8 }}>{value}</Text>}
                <FontAwesome name="angle-right" size={20} color={theme.tabIconDefault} />
            </View>
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    contentContainer: {
        padding: 20,
        paddingBottom: 40,
    },
    section: {
        marginBottom: 24,
        borderRadius: 12,
        overflow: 'hidden',
    },
    sectionHeader: {
        fontSize: 12,
        fontWeight: 'bold',
        marginBottom: 8,
        marginLeft: 12,
    },
    row: {
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    rowTitle: {
        fontSize: 16,
    },
    rowSubtitle: {
        fontSize: 12,
        marginTop: 2,
    },
});
