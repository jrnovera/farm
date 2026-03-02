import { useColorScheme } from '@/components/useColorScheme';
import { Colors } from '@/constants/Colors';
import { auth, db } from '@/lib/firebase';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Link, router } from 'expo-router';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const ROLES = [
    { key: 'farmer', label: 'I am a Farmer' },
    { key: 'buyer', label: 'I am a Buyer' },
];

export default function SignupScreen() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];
    const [role, setRole] = useState('farmer');
    const [fullName, setFullName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [agreed, setAgreed] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSignup = async () => {
        if (!fullName.trim() || !phone.trim() || !email.trim() || !password || !confirmPassword) {
            Alert.alert('Validation', 'Please fill in all fields.');
            return;
        }
        if (!agreed) {
            Alert.alert('Validation', 'Please agree to the Community Guidelines and Regional Trade Terms.');
            return;
        }
        if (password !== confirmPassword) {
            Alert.alert('Validation', 'Passwords do not match.');
            return;
        }

        setLoading(true);
        try {
            const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
            await setDoc(doc(db, 'users', credential.user.uid), {
                email: email.trim(),
                phone: phone.trim(),
                password,
                name: fullName.trim(),
                photo: '',
                role,
                createdAt: serverTimestamp(),
            });
            router.replace(role === 'farmer' ? '/(farmer)/index' as any : '/(tabs)' as any);
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Unable to create account.';
            Alert.alert('Signup failed', message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView
            style={[styles.scrollView, { backgroundColor: theme.background }]}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
        >
            {/* Header */}
            <Text style={[styles.heading, { color: theme.text }]}>Join the Community</Text>
            <Text style={[styles.subtitle, { color: theme.tabIconDefault }]}>
                Empowering African farmers and buyers through secure trade.
            </Text>

            {/* Role Selector */}
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Tell us who you are</Text>
            <View style={styles.roleRow}>
                {ROLES.map((r) => {
                    const isActive = role === r.key;
                    return (
                        <TouchableOpacity
                            key={r.key}
                            onPress={() => setRole(r.key)}
                            style={[
                                styles.roleChip,
                                isActive
                                    ? { backgroundColor: theme.text, borderColor: theme.text }
                                    : { backgroundColor: theme.card, borderColor: theme.border },
                            ]}
                        >
                            <Text style={[styles.roleText, { color: isActive ? '#fff' : theme.text }]}>{r.label}</Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            {/* Full Name */}
            <Text style={[styles.label, { color: theme.text }]}>Full Name</Text>
            <View style={[styles.inputRow, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <FontAwesome name="user-o" size={16} color={theme.tabIconDefault} style={styles.inputIcon} />
                <TextInput
                    value={fullName}
                    onChangeText={setFullName}
                    style={[styles.input, { color: theme.text }]}
                    placeholder="John Doe"
                    placeholderTextColor={theme.tabIconDefault}
                />
            </View>

            {/* Phone / Email */}
            <Text style={[styles.label, { color: theme.text }]}>Phone Number</Text>
            <View style={[styles.inputRow, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <FontAwesome name="phone" size={16} color={theme.tabIconDefault} style={styles.inputIcon} />
                <TextInput
                    value={phone}
                    onChangeText={setPhone}
                    style={[styles.input, { color: theme.text }]}
                    placeholder="+234..."
                    placeholderTextColor={theme.tabIconDefault}
                    keyboardType="phone-pad"
                />
            </View>

            <Text style={[styles.label, { color: theme.text }]}>Email</Text>
            <View style={[styles.inputRow, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <FontAwesome name="envelope-o" size={16} color={theme.tabIconDefault} style={styles.inputIcon} />
                <TextInput
                    value={email}
                    onChangeText={setEmail}
                    style={[styles.input, { color: theme.text }]}
                    placeholder="example@farm.com"
                    placeholderTextColor={theme.tabIconDefault}
                    autoCapitalize="none"
                    keyboardType="email-address"
                />
            </View>

            {/* Password */}
            <Text style={[styles.label, { color: theme.text }]}>Password</Text>
            <View style={[styles.inputRow, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <FontAwesome name="lock" size={16} color={theme.tabIconDefault} style={styles.inputIcon} />
                <TextInput
                    value={password}
                    onChangeText={setPassword}
                    style={[styles.input, { color: theme.text, flex: 1 }]}
                    placeholder="••••••••"
                    placeholderTextColor={theme.tabIconDefault}
                    secureTextEntry={!showPassword}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                    <FontAwesome name={showPassword ? 'eye' : 'eye-slash'} size={18} color={theme.tabIconDefault} />
                </TouchableOpacity>
            </View>

            <Text style={[styles.label, { color: theme.text }]}>Confirm Password</Text>
            <View style={[styles.inputRow, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <FontAwesome name="lock" size={16} color={theme.tabIconDefault} style={styles.inputIcon} />
                <TextInput
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    style={[styles.input, { color: theme.text, flex: 1 }]}
                    placeholder="••••••••"
                    placeholderTextColor={theme.tabIconDefault}
                    secureTextEntry={!showPassword}
                />
            </View>

            {/* Agreement Checkbox */}
            <TouchableOpacity style={styles.agreementRow} onPress={() => setAgreed(!agreed)} activeOpacity={0.7}>
                <View style={[styles.checkbox, { borderColor: theme.border, backgroundColor: agreed ? theme.primary : theme.card }]}>
                    {agreed && <FontAwesome name="check" size={12} color="#fff" />}
                </View>
                <Text style={[styles.agreementText, { color: theme.tabIconDefault }]}>
                    By creating an account, I agree to the{' '}
                    <Text style={{ color: theme.primary, fontWeight: '600' }}>Community Guidelines</Text> and{' '}
                    <Text style={{ color: theme.primary, fontWeight: '600' }}>Regional Trade Terms</Text> for secure agricultural commerce.
                </Text>
            </TouchableOpacity>

            {/* Create Account Button */}
            <TouchableOpacity
                style={[styles.signupButton, { backgroundColor: theme.primary, opacity: loading ? 0.7 : 1 }]}
                onPress={handleSignup}
                disabled={loading}
            >
                <Text style={styles.signupButtonText}>{loading ? 'Creating...' : 'Create Account'}</Text>
            </TouchableOpacity>

            {/* Secure Sign Up label */}
            <Text style={[styles.secureLabel, { color: theme.tabIconDefault }]}>SECURE SIGN UP</Text>

            {/* Footer */}
            <View style={styles.footer}>
                <Text style={{ color: theme.text }}>Already have an account? </Text>
                <Link href="/(auth)/login" asChild>
                    <TouchableOpacity>
                        <Text style={{ color: theme.primary, fontWeight: 'bold' }}>Log In</Text>
                    </TouchableOpacity>
                </Link>
            </View>

            {/* Trust Badge */}
            <View style={styles.trustBadge}>
                <View style={[styles.shieldCircle, { backgroundColor: theme.primary }]}>
                    <FontAwesome name="check" size={18} color="#fff" />
                </View>
                <Text style={[styles.trustText, { color: theme.tabIconDefault }]}>TRUSTED BY 50K+ FARMERS</Text>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: 24,
        paddingTop: 60,
        paddingBottom: 40,
    },
    heading: {
        fontSize: 30,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 15,
        lineHeight: 22,
        marginBottom: 28,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 14,
    },
    roleRow: {
        flexDirection: 'row',
        marginBottom: 24,
    },
    roleChip: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 28,
        borderWidth: 1.5,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
    },
    roleText: {
        fontSize: 14,
        fontWeight: '600',
    },
    label: {
        marginBottom: 8,
        fontWeight: '600',
        fontSize: 14,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 54,
        borderRadius: 12,
        borderWidth: 1,
        paddingHorizontal: 14,
        marginBottom: 18,
    },
    inputIcon: {
        marginRight: 12,
        width: 20,
        textAlign: 'center',
    },
    input: {
        flex: 1,
        fontSize: 15,
        height: 54,
    },
    eyeButton: {
        padding: 8,
    },
    agreementRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 24,
    },
    checkbox: {
        width: 22,
        height: 22,
        borderRadius: 4,
        borderWidth: 1.5,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
        marginTop: 2,
    },
    agreementText: {
        flex: 1,
        fontSize: 12,
        lineHeight: 18,
    },
    signupButton: {
        height: 54,
        borderRadius: 28,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    signupButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    secureLabel: {
        textAlign: 'center',
        fontSize: 11,
        letterSpacing: 1.5,
        marginBottom: 16,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginBottom: 32,
    },
    trustBadge: {
        alignItems: 'center',
    },
    shieldCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    trustText: {
        fontSize: 11,
        letterSpacing: 1.5,
        fontWeight: '600',
    },
});
