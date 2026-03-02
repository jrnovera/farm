import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Link } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useColorScheme } from '@/components/useColorScheme';
import { Colors } from '@/constants/Colors';
import { auth, db } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';

export default function FarmerDashboard() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];
    const [userName, setUserName] = useState('');
    const [products, setProducts] = useState<any[]>([]);
    const [loadingProducts, setLoadingProducts] = useState(true);

    useEffect(() => {
        const unsub = onAuthStateChanged(auth, async (user) => {
            if (user) {
                try {
                    const snap = await getDoc(doc(db, 'users', user.uid));
                    if (snap.exists()) setUserName(snap.data().name ?? '');
                } catch {}

                try {
                    const q = query(collection(db, 'products'), where('ownerId', '==', user.uid));
                    const snapProducts = await getDocs(q);
                    const list = snapProducts.docs.map((d) => ({ id: d.id, ...d.data() }));
                    setProducts(list as any[]);
                } catch (e) {
                    setProducts([]);
                } finally {
                    setLoadingProducts(false);
                }
            }
        });
        return unsub;
    }, []);

    return (
        <SafeAreaView style={[s.safeArea, { backgroundColor: '#FFFFFF' }]}>
            <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={s.headerRow}>
                    <View>
                        <Text style={s.greeting}>Hello, {userName || 'Farmer'}</Text>
                        <Text style={s.headerSub}>Here's your farm overview</Text>
                    </View>
                    <TouchableOpacity style={s.bellBtn}>
                        <FontAwesome name="bell" size={18} color="#1C1C1E" />
                        <View style={s.bellDot} />
                    </TouchableOpacity>
                </View>

              

                {/* Revenue Banner */}
                <View style={s.revenueBanner}>
                    <View style={s.revenueLeft}>
                        <Text style={s.revenueLabel}>Total Revenue</Text>
                        <Text style={s.revenueValue}>$2,450.00</Text>
                        <View style={s.revenueBadge}>
                            <FontAwesome name="arrow-up" size={10} color="#fff" />
                            <Text style={s.revenueBadgeText}>+12% this month</Text>
                        </View>
                    </View>
                    <View style={s.revenueIcon}>
                        <FontAwesome name="line-chart" size={28} color="rgba(255,255,255,0.6)" />
                    </View>
                </View>

                {/* Quick Stats */}
                <View style={s.statsRow}>
                    <View style={[s.statCard, { backgroundColor: '#FFF8E1' }]}> 
                        <View style={[s.statIconWrap, { backgroundColor: '#FFD600' }]}> 
                            <FontAwesome name="shopping-bag" size={16} color="#fff" /> 
                        </View> 
                        <Text style={s.statValue}>{products.length}</Text> 
                        <Text style={s.statLabel}>Products</Text> 
                    </View>
                    <View style={[s.statCard, { backgroundColor: '#E8F5E9' }]}>
                        <View style={[s.statIconWrap, { backgroundColor: '#16C65A' }]}>
                            <FontAwesome name="check-circle" size={16} color="#fff" />
                        </View>
                        <Text style={s.statValue}>8</Text>
                        <Text style={s.statLabel}>Completed</Text>
                    </View>
                    <View style={[s.statCard, { backgroundColor: '#FFF3E0' }]}>
                        <View style={[s.statIconWrap, { backgroundColor: '#FF6B00' }]}>
                            <FontAwesome name="clock-o" size={16} color="#fff" />
                        </View>
                        <Text style={s.statValue}>3</Text>
                        <Text style={s.statLabel}>Pending</Text>
                    </View>
                </View>

                {/* Quick Actions */}
                <Text style={s.sectionTitle}>Quick Actions</Text>
                <View style={s.actionsRow}>
                    <Link href="/product/post" asChild>
                        <TouchableOpacity style={s.actionCard} activeOpacity={0.85}>
                            <View style={[s.actionIconWrap, { backgroundColor: '#16C65A' }]}>
                                <FontAwesome name="plus" size={20} color="#fff" />
                            </View>
                            <Text style={s.actionLabel}>Add Product</Text>
                        </TouchableOpacity>
                    </Link>
                    <TouchableOpacity style={s.actionCard} activeOpacity={0.85}>
                        <View style={[s.actionIconWrap, { backgroundColor: '#0A6CFF' }]}>
                            <FontAwesome name="bar-chart" size={18} color="#fff" />
                        </View>
                        <Text style={s.actionLabel}>Analytics</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={s.actionCard} activeOpacity={0.85}>
                        <View style={[s.actionIconWrap, { backgroundColor: '#FF6B00' }]}>
                            <FontAwesome name="truck" size={18} color="#fff" />
                        </View>
                        <Text style={s.actionLabel}>Orders</Text>
                    </TouchableOpacity>
                </View>

                {/* My Products */}
                <View style={s.sectionRow}>
                    <Text style={s.sectionTitle}>My Products</Text>
                    <Link href="/(farmer)/shop" asChild>
                        <TouchableOpacity><Text style={s.viewAll}>View All</Text></TouchableOpacity>
                    </Link>
                </View>
                {loadingProducts ? (
                    <Text style={s.loadingText}>Loading your products...</Text>
                ) : products.length === 0 ? (
                    <View style={s.emptyBox}>
                        <FontAwesome name="inbox" size={32} color="#D0D5DD" />
                        <Text style={s.emptyText}>No products yet. Tap "Add Product" above to get started.</Text>
                    </View>
                ) : (
                    products.slice(0, 4).map((item) => (
                        <View key={item.id} style={s.productCard}>
                            <Image source={{ uri: (item.photos?.[0]) || 'https://via.placeholder.com/60' }} style={s.productImage} />
                            <View style={s.productBody}>
                                <Text style={s.productName} numberOfLines={1}>{item.name}</Text>
                                <Text style={s.productPrice}>{item.price ? `$${Number(item.price).toLocaleString()}` : '—'}</Text>
                                <View style={s.productTagRow}>
                                    <View style={s.productTag}>
                                        <Text style={s.productTagText}>{item.category || 'Uncategorized'}</Text>
                                    </View>
                                </View>
                            </View>
                            <FontAwesome name="chevron-right" size={14} color="#D0D5DD" />
                        </View>
                    ))
                )}

                {/* Tip Banner */}
                <View style={s.tipBanner}>
                    <View style={s.tipIconWrap}>
                        <FontAwesome name="lightbulb-o" size={20} color="#FFD600" />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={s.tipTitle}>Farming Tip</Text>
                        <Text style={s.tipSub}>Rotate your crops seasonally to improve soil health and boost yields by up to 25%.</Text>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const s = StyleSheet.create({
    safeArea: { flex: 1 },
    content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 32 },

    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    greeting: { fontSize: 24, fontWeight: '900', color: '#1C1C1E', letterSpacing: -0.5 },
    headerSub: { fontSize: 13, color: '#9BA1A6', marginTop: 2, fontWeight: '500' },
    bellBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#F4F6F8', alignItems: 'center', justifyContent: 'center' },
    bellDot: { position: 'absolute', top: 10, right: 12, width: 8, height: 8, borderRadius: 4, backgroundColor: '#FF3B30', borderWidth: 1.5, borderColor: '#fff' },

    revenueBanner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#16C65A', borderRadius: 20, padding: 22, marginBottom: 18, shadowColor: '#16C65A', shadowOpacity: 0.35, shadowRadius: 14, shadowOffset: { width: 0, height: 8 }, elevation: 8 },
    revenueLeft: {},
    revenueLabel: { color: 'rgba(255,255,255,0.75)', fontSize: 13, fontWeight: '600', marginBottom: 4 },
    revenueValue: { color: '#fff', fontSize: 32, fontWeight: '900', letterSpacing: -1 },
    revenueBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, marginTop: 8, alignSelf: 'flex-start', gap: 4 },
    revenueBadgeText: { color: '#fff', fontSize: 12, fontWeight: '700' },
    revenueIcon: { width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },

    statsRow: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 10, rowGap: 12, marginBottom: 22 },
    statCard: { flexBasis: '31%', minWidth: 100, borderRadius: 16, padding: 14, alignItems: 'center' },
    statCardWide: { flex: 1 },
    statIconWrap: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
    statValue: { fontSize: 22, fontWeight: '900', color: '#1C1C1E', marginBottom: 2 },
    statLabel: { fontSize: 11, fontWeight: '600', color: '#9BA1A6' },

    sectionTitle: { fontSize: 18, fontWeight: '800', color: '#1C1C1E', marginBottom: 12 },
    sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    viewAll: { fontSize: 13, fontWeight: '700', color: '#16C65A' },

    actionsRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
    actionCard: { flex: 1, backgroundColor: '#F8FAFB', borderRadius: 16, paddingVertical: 18, alignItems: 'center', borderWidth: 1, borderColor: '#F0F2F5' },
    actionIconWrap: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
    actionLabel: { fontSize: 12, fontWeight: '700', color: '#1C1C1E' },

    loadingText: { color: '#9BA1A6', fontSize: 14, marginBottom: 12 },
    emptyBox: { alignItems: 'center', paddingVertical: 28, backgroundColor: '#FAFBFC', borderRadius: 16, borderWidth: 1, borderColor: '#F0F2F5', marginBottom: 16 },
    emptyText: { color: '#9BA1A6', fontSize: 13, marginTop: 10, textAlign: 'center', paddingHorizontal: 30 },

    productCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: '#F0F2F5', shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
    productImage: { width: 56, height: 56, borderRadius: 14, marginRight: 14, backgroundColor: '#F0F2F5' },
    productBody: { flex: 1 },
    productName: { fontSize: 14, fontWeight: '800', color: '#1C1C1E' },
    productPrice: { fontSize: 16, fontWeight: '900', color: '#16C65A', marginTop: 4 },
    productTagRow: { flexDirection: 'row', marginTop: 6 },
    productTag: { backgroundColor: '#F0F7F1', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
    productTagText: { fontSize: 10, fontWeight: '700', color: '#16C65A' },

    tipBanner: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#FFFDE7', borderRadius: 16, padding: 16, marginTop: 8, borderWidth: 1, borderColor: '#FFF9C4' },
    tipIconWrap: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFF8E1', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
    tipTitle: { fontSize: 14, fontWeight: '800', color: '#1C1C1E', marginBottom: 4 },
    tipSub: { fontSize: 12, color: '#78716C', lineHeight: 18 },
});
