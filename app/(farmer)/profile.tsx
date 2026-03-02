import { useColorScheme } from '@/components/useColorScheme';
import { Colors } from '@/constants/Colors';
import { auth, db } from '@/lib/firebase';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { router } from 'expo-router';
import { signOut, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';

export default function FarmerProfile() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];
    const [userName, setUserName] = useState('');
    const [userEmail, setUserEmail] = useState('');

    useEffect(() => {
        const unsub = onAuthStateChanged(auth, async (user) => {
            if (user) {
                setUserEmail(user.email ?? '');
                try {
                    const snap = await getDoc(doc(db, 'users', user.uid));
                    if (snap.exists()) setUserName(snap.data().name ?? '');
                } catch {}
            }
        });
        return unsub;
    }, []);

    const handleLogout = async () => {
        try {
            await signOut(auth);
            Alert.alert('Signed out', 'You have been signed out.');
            router.replace('/(auth)/login');
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Unable to sign out.';
            Alert.alert('Sign out error', message);
        }
    };

    return (
        <ScrollView style={[styles.container, { backgroundColor: theme.background }]} contentContainerStyle={styles.contentContainer}>
            {/* Profile Header */}
            <View style={{ alignItems: 'center', marginBottom: 32 }}>
                <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: theme.border, marginBottom: 12 }} />
                <Text style={{ fontSize: 20, fontWeight: 'bold', color: theme.text }}>{userName || 'Farmer'}</Text>
                <Text style={{ color: theme.tabIconDefault }}>{userEmail}</Text>
                <View style={styles.roleBadge}>
                    <Text style={styles.roleText}>FARMER</Text>
                </View>
            </View>

            {/* Notifications */}
            <View style={styles.section}>
                <Text style={[styles.sectionHeader, { color: theme.primary }]}>NOTIFICATIONS</Text>
                <View style={[styles.row, { backgroundColor: theme.card }]}>
                    <View style={{ flex: 1 }}>
                        <Text style={[styles.rowTitle, { color: theme.text }]}>Order Alerts</Text>
                        <Text style={[styles.rowSubtitle, { color: theme.tabIconDefault }]}>New orders and payment updates</Text>
                    </View>
                    <Switch value={true} trackColor={{ false: '#767577', true: theme.primary }} />
                </View>
                <View style={[styles.row, { backgroundColor: theme.card }]}>
                    <View style={{ flex: 1 }}>
                        <Text style={[styles.rowTitle, { color: theme.text }]}>Market Prices</Text>
                        <Text style={[styles.rowSubtitle, { color: theme.tabIconDefault }]}>Daily price updates for your products</Text>
                    </View>
                    <Switch value={false} trackColor={{ false: '#767577', true: theme.primary }} />
                </View>
            </View>

            {/* Region */}
            <View style={styles.section}>
                <Text style={[styles.sectionHeader, { color: theme.primary }]}>REGION & LANGUAGE</Text>
                <SettingsLink title="Language" value="English" theme={theme} />
                <View style={{ height: 1, backgroundColor: theme.border }} />
                <SettingsLink title="Currency" value="NGN (\u20A6)" theme={theme} />
            </View>

            {/* Support */}
            <View style={styles.section}>
                <Text style={[styles.sectionHeader, { color: theme.primary }]}>SUPPORT</Text>
                <SettingsLink title="Help Center & FAQ" theme={theme} />
                <View style={{ height: 1, backgroundColor: theme.border }} />
                <SettingsLink title="Contact Moderator" theme={theme} />
                <View style={{ height: 1, backgroundColor: theme.border, marginTop: 8 }} />
                <TouchableOpacity onPress={handleLogout} style={[styles.row, { justifyContent: 'center', backgroundColor: theme.card }]}>
                    <Text style={{ color: '#E04949', fontWeight: '700', fontSize: 16 }}>Log Out</Text>
                </TouchableOpacity>
            </View>

            <Text style={{ textAlign: 'center', color: theme.tabIconDefault, marginTop: 24 }}>Ver 2.4.0 (A-102)</Text>
        </ScrollView>
    );
}

function SettingsLink({ title, value, theme }: { title: string; value?: string; theme: any }) {
    return (
        <TouchableOpacity style={[styles.row, { backgroundColor: theme.card }]}>
            <Text style={[styles.rowTitle, { color: theme.text }]}>{title}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                {value && <Text style={{ color: theme.tabIconDefault, marginRight: 8 }}>{value}</Text>}
                <FontAwesome name="angle-right" size={20} color={theme.tabIconDefault} />
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    contentContainer: { padding: 20, paddingBottom: 40 },
    roleBadge: { marginTop: 8, backgroundColor: '#E8F7EC', paddingHorizontal: 14, paddingVertical: 4, borderRadius: 12 },
    roleText: { color: '#16C65A', fontWeight: '800', fontSize: 11, letterSpacing: 1 },
    section: { marginBottom: 24, borderRadius: 12, overflow: 'hidden' },
    sectionHeader: { fontSize: 12, fontWeight: 'bold', marginBottom: 8, marginLeft: 12 },
    row: { padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    rowTitle: { fontSize: 16 },
    rowSubtitle: { fontSize: 12, marginTop: 2 },
});
