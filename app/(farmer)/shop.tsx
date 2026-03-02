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

import { useColorScheme } from '@/components/useColorScheme';
import { Colors } from '@/constants/Colors';
import { auth, db } from '@/lib/firebase';
import { collection, onSnapshot, query, where } from 'firebase/firestore';

type Product = {
    id: string;
    name?: string;
    price?: number;
    category?: string;
    photos?: string[];
};

export default function Shop() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const user = auth.currentUser;
        if (!user) return;
        const q = query(collection(db, 'products'), where('ownerId', '==', user.uid));
        const unsub = onSnapshot(q, (snap) => {
            const list = snap.docs.map((d) => {
                const data = d.data() as Product;
                return { ...data, id: d.id };
            });
            setProducts(list);
            setLoading(false);
        }, () => setLoading(false));
        return unsub;
    }, []);

    return (
        <View style={[s.wrapper, { backgroundColor: '#FFFFFF' }]}>
            {/* Header */}
            <View style={s.headerRow}>
                <Text style={[s.headerTitle, { color: theme.text }]}>My Shop</Text>
                <Text style={[s.headerSub, { color: theme.tabIconDefault }]}>{products.length} {products.length === 1 ? 'product' : 'products'}</Text>
            </View>

            {/* Big Add Product Button */}
            <View style={s.ctaRow}>
                <Link href="/product/post" asChild>
                    <TouchableOpacity style={s.ctaButton} activeOpacity={0.85}>
                        <View style={s.ctaIconWrap}>
                            <FontAwesome name="plus" size={18} color="#fff" />
                        </View>
                        <Text style={s.ctaText}>Add New Product</Text>
                        <FontAwesome name="chevron-right" size={14} color="#fff" style={{ marginLeft: 'auto' }} />
                    </TouchableOpacity>
                </Link>
            </View>

            {loading ? (
                <View style={s.centerBox}>
                    <Text style={{ color: theme.tabIconDefault, fontSize: 14 }}>Loading your products...</Text>
                </View>
            ) : products.length === 0 ? (
                <View style={s.emptyContainer}>
                    <View style={[s.emptyIconWrap, { backgroundColor: '#E8F7EC' }]}>
                        <FontAwesome name="shopping-bag" size={36} color={theme.primary} />
                    </View>
                    <Text style={[s.emptyTitle, { color: theme.text }]}>No products yet</Text>
                    <Text style={[s.emptySub, { color: theme.tabIconDefault }]}>
                        Tap the button above to list your first product on the marketplace.
                    </Text>
                </View>
            ) : (
                <ScrollView contentContainerStyle={s.listContent} showsVerticalScrollIndicator={false}>
                    {products.map((item) => (
                        <View key={item.id} style={s.card}>
                            <Image source={{ uri: item.photos?.[0] || 'https://via.placeholder.com/80' }} style={s.cardImage} />
                            <View style={s.cardBody}>
                                <Text style={[s.cardTitle, { color: theme.text }]} numberOfLines={1}>{item.name || 'Untitled product'}</Text>
                                <Text style={s.cardPrice}>{item.price ? `₦${Number(item.price).toLocaleString()}` : 'Price not set'}</Text>
                                <View style={s.cardTagRow}>
                                    <View style={s.cardTag}>
                                        <Text style={s.cardTagText}>{item.category || 'Uncategorized'}</Text>
                                    </View>
                                </View>
                            </View>
                            <TouchableOpacity style={s.cardAction}>
                                <FontAwesome name="ellipsis-v" size={16} color={theme.tabIconDefault} />
                            </TouchableOpacity>
                        </View>
                    ))}
                </ScrollView>
            )}
        </View>
    );
}

const s = StyleSheet.create({
    wrapper: { flex: 1 },

    headerRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 6 },
    headerTitle: { fontSize: 26, fontWeight: '900', letterSpacing: -0.5 },
    headerSub: { fontSize: 13, fontWeight: '600' },

    ctaRow: { paddingHorizontal: 20, paddingVertical: 10 },
    ctaButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#16C65A', paddingVertical: 16, paddingHorizontal: 18, borderRadius: 16, shadowColor: '#16C65A', shadowOpacity: 0.4, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
    ctaIconWrap: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center', marginRight: 14 },
    ctaText: { color: '#fff', fontSize: 16, fontWeight: '800' },

    centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center' },

    emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
    emptyIconWrap: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
    emptyTitle: { fontSize: 18, fontWeight: '700', marginBottom: 6 },
    emptySub: { fontSize: 14, textAlign: 'center', lineHeight: 21, color: '#9BA1A6' },

    listContent: { paddingHorizontal: 20, paddingBottom: 32 },
    card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, padding: 14, marginBottom: 14, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 3, borderWidth: 1, borderColor: '#F0F2F5' },
    cardImage: { width: 72, height: 72, borderRadius: 14, marginRight: 14, backgroundColor: '#F0F2F5' },
    cardBody: { flex: 1 },
    cardTitle: { fontSize: 15, fontWeight: '800', marginBottom: 4 },
    cardPrice: { fontSize: 16, fontWeight: '900', color: '#16C65A', marginBottom: 6 },
    cardTagRow: { flexDirection: 'row' },
    cardTag: { backgroundColor: '#F0F7F1', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    cardTagText: { fontSize: 11, fontWeight: '700', color: '#16C65A' },
    cardAction: { padding: 10 },
});
