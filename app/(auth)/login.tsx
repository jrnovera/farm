import { useColorScheme } from '@/components/useColorScheme';
import { Colors } from '@/constants/Colors';
import { auth, db } from '@/lib/firebase';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Link, router } from 'expo-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function LoginScreen() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Validation', 'Please provide both email and password.');
            return;
        }

        setLoading(true);
        try {
            const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
            const snap = await getDoc(doc(db, 'users', credential.user.uid));
            const role = snap.exists() ? (snap.data().role ?? 'buyer') : 'buyer';
            router.replace(role === 'farmer' ? '/(farmer)' as any : '/(tabs)' as any);
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Unable to log in.';
            Alert.alert('Login failed', message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <View style={styles.content}>
                <Text style={[styles.title, { color: theme.text }]}>Welcome Back</Text>
                <Text style={[styles.subtitle, { color: theme.tabIconDefault }]}>Join the community of modern African farmers and traders</Text>

                <View style={styles.inputContainer}>
                    <Text style={[styles.label, { color: theme.text }]}>Email or Phone Number</Text>
                    <TextInput
                        value={email}
                        onChangeText={setEmail}
                        style={[styles.input, { backgroundColor: theme.card, borderColor: theme.border, color: theme.text }]}
                        placeholder="example@farm.com"
                        placeholderTextColor={theme.tabIconDefault}
                        autoCapitalize="none"
                    />
                </View>

                <View style={styles.inputContainer}>
                    <Text style={[styles.label, { color: theme.text }]}>Password</Text>
                    <TextInput
                        value={password}
                        onChangeText={setPassword}
                        style={[styles.input, { backgroundColor: theme.card, borderColor: theme.border, color: theme.text }]}
                        placeholder="••••••••"
                        placeholderTextColor={theme.tabIconDefault}
                        secureTextEntry
                    />
                </View>

                <TouchableOpacity style={{ alignSelf: 'flex-end', marginBottom: 24 }}>
                    <Text style={{ color: theme.primary }}>Forgot Password?</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.loginButton, { backgroundColor: theme.primary }]}
                    onPress={handleLogin}
                    disabled={loading}
                >
                    <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>Log In</Text>
                </TouchableOpacity>

                <View style={{ alignItems: 'center', marginVertical: 24 }}>
                    <Text style={{ color: theme.tabIconDefault }}>or continue with</Text>
                    <View style={{ flexDirection: 'row', marginTop: 16 }}>
                        <FontAwesome name="google" size={32} color={theme.text} style={{ marginHorizontal: 12 }} />
                        <FontAwesome name="facebook-square" size={32} color="#3b5998" style={{ marginHorizontal: 12 }} />
                    </View>
                </View>

                <View style={styles.footer}>
                    <Text style={{ color: theme.text }}>Don't have an account? </Text>
                    <Link href="/(auth)/signup" asChild>
                        <TouchableOpacity>
                            <Text style={{ color: theme.primary, fontWeight: 'bold' }}>Create Account</Text>
                        </TouchableOpacity>
                    </Link>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 24,
    },
    content: {
        width: '100%',
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        marginBottom: 32,
        lineHeight: 22,
    },
    inputContainer: {
        marginBottom: 16,
    },
    label: {
        marginBottom: 8,
        fontWeight: '600',
    },
    input: {
        height: 50,
        borderRadius: 8,
        borderWidth: 1,
        paddingHorizontal: 16,
    },
    loginButton: {
        height: 50,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 16,
    },
});
