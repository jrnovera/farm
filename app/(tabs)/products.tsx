import { useColorScheme } from '@/components/useColorScheme';
import { Colors } from '@/constants/Colors';
import { db } from '@/lib/firebase';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useRouter } from 'expo-router';
import { collection, DocumentData, onSnapshot, QuerySnapshot } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
    Dimensions,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

const { width } = Dimensions.get('window');
const CARD_GAP = 12;
const CARD_WIDTH = (width - 20 * 2 - CARD_GAP) / 2;

const CATEGORIES = ['All', 'Seeds', 'Fertilizer', 'Livestock'];

type Product = {
    id: string;
    name?: string;
    price?: number;
    location?: string;
    rating?: number;
    reviews?: number;
    badge?: string | null;
    image?: string;
    category?: string;
    photos?: string[];
};

export default function Products() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];
    const router = useRouter();
    const [activeCategory, setActiveCategory] = useState('All');
    const [search, setSearch] = useState('');
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [added, setAdded] = useState<Set<string>>(new Set());

    useEffect(() => {
        const unsub = onSnapshot(collection(db, 'products'), (snap: QuerySnapshot<DocumentData>) => {
            const list = snap.docs.map((d) => {
                const data = d.data() as Product;
                return { ...data, id: d.id };
            });
            setProducts(list);
            setLoading(false);
        }, () => setLoading(false));
        return unsub;
    }, []);

    const filtered = products.filter((p) => {
        const matchesCategory = activeCategory === 'All' || (p.category ?? 'Uncategorized') === activeCategory;
        const term = search.toLowerCase();
        const matchesSearch = !term || (p.name ?? '').toLowerCase().includes(term) || (p.location ?? '').toLowerCase().includes(term);
        return matchesCategory && matchesSearch;
    });

    return (
        <View style={[st.wrapper, { backgroundColor: theme.background }]}>
            <ScrollView style={st.container} contentContainerStyle={st.contentContainer}>
                <View style={st.searchRow}>
                    <View style={[st.searchBar, { backgroundColor: theme.card, borderColor: theme.border }]}>
                        <FontAwesome name="search" size={16} color={theme.tabIconDefault} style={{ marginRight: 10 }} />
                        <TextInput style={[st.searchInput, { color: theme.text }]} placeholder="Search seeds, tools..." placeholderTextColor={theme.tabIconDefault} value={search} onChangeText={setSearch} />
                    </View>
                    <TouchableOpacity style={[st.filterButton, { borderColor: theme.primary }]}>
                        <FontAwesome name="sliders" size={20} color={theme.primary} />
                    </TouchableOpacity>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={st.chipRow} contentContainerStyle={{ paddingRight: 20 }}>
                    {CATEGORIES.map((cat) => {
                        const isActive = activeCategory === cat;
                        return (
                            <TouchableOpacity key={cat} onPress={() => setActiveCategory(cat)} style={[st.chip, isActive ? { backgroundColor: theme.primary } : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 }]}>
                                <Text style={[st.chipText, { color: isActive ? '#fff' : theme.text }]}>{cat}</Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>

                <View style={[st.divider, { backgroundColor: theme.border }]} />

                {loading ? (
                    <Text style={{ color: theme.tabIconDefault }}>Loading products...</Text>
                ) : filtered.length === 0 ? (
                    <Text style={{ color: theme.tabIconDefault }}>No products found.</Text>
                ) : (
                <View style={st.grid}>
                    {filtered.map((product) => (
                        <TouchableOpacity
                            key={product.id}
                            style={[st.card, { backgroundColor: theme.card, width: CARD_WIDTH }]}
                            activeOpacity={0.9}
                            onPress={() => router.push({ pathname: '/product/[id]', params: { id: product.id } })}
                        >
                            <View style={st.imageWrapper}>
                                <Image source={{ uri: product.image || product.photos?.[0] || 'https://via.placeholder.com/300' }} style={st.cardImage} />
                                {product.badge && (
                                    <View style={[st.badge, { backgroundColor: product.badge === 'ECO FRIENDLY' ? theme.primary : '#FF6B00' }]}>
                                        <Text style={st.badgeText}>{product.badge}</Text>
                                    </View>
                                )}
                                <TouchableOpacity
                                    style={[st.addButton, { backgroundColor: theme.primary }]}
                                    onPress={() => {
                                        setAdded((prev) => {
                                            const next = new Set(prev);
                                            if (next.has(product.id)) next.delete(product.id); else next.add(product.id);
                                            return next;
                                        });
                                    }}
                                >
                                    <FontAwesome name={added.has(product.id) ? 'check' : 'plus'} size={14} color="#fff" />
                                </TouchableOpacity>
                            </View>
                            <View style={st.cardBody}>
                                <Text style={[st.cardName, { color: theme.text }]} numberOfLines={1}>{product.name}</Text>
                                <Text style={[st.cardPrice, { color: theme.primary }]}>{product.price ? `$${Number(product.price).toLocaleString()}` : 'Price not set'}</Text>
                                <View style={st.cardMeta}><FontAwesome name="map-marker" size={12} color={theme.tabIconDefault} /><Text style={[st.cardLocation, { color: theme.tabIconDefault }]} numberOfLines={1}>{product.location || '—'}</Text></View>
                                {(product.rating || product.reviews) && (
                                    <View style={st.cardMeta}><FontAwesome name="star" size={12} color="#FFC107" /><Text style={[st.cardRating, { color: theme.text }]}> {product.rating ?? '-'} ({product.reviews ?? 0})</Text></View>
                                )}
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>
                )}
            </ScrollView>

            <TouchableOpacity style={[st.fab, { backgroundColor: theme.primary }]}>
                <FontAwesome name="shopping-cart" size={22} color="#fff" />
            </TouchableOpacity>
        </View>
    );
}

const st = StyleSheet.create({
    wrapper: { flex: 1 },
    container: { flex: 1 },
    contentContainer: { padding: 20, paddingBottom: 100 },
    searchRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
    searchBar: { flex: 1, flexDirection: 'row', alignItems: 'center', height: 48, borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, marginRight: 10 },
    searchInput: { flex: 1, fontSize: 15, height: 48 },
    filterButton: { width: 48, height: 48, borderRadius: 12, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
    chipRow: { marginBottom: 16 },
    chip: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, marginRight: 10 },
    chipText: { fontSize: 14, fontWeight: '600' },
    divider: { height: 1, marginBottom: 20 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
    card: { borderRadius: 14, marginBottom: CARD_GAP, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6, elevation: 3 },
    imageWrapper: { position: 'relative' },
    cardImage: { width: '100%', height: CARD_WIDTH * 1.1, borderTopLeftRadius: 14, borderTopRightRadius: 14, backgroundColor: '#e1e1e1' },
    badge: { position: 'absolute', top: 10, left: 10, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
    badgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold', letterSpacing: 0.5 },
    addButton: { position: 'absolute', bottom: -14, right: 12, width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 3, elevation: 4 },
    cardBody: { padding: 12, paddingTop: 8 },
    cardName: { fontSize: 14, fontWeight: 'bold', marginBottom: 2 },
    cardPrice: { fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
    cardMeta: { flexDirection: 'row', alignItems: 'center', marginBottom: 2 },
    cardLocation: { fontSize: 12, marginLeft: 4 },
    cardRating: { fontSize: 12 },
    fab: { position: 'absolute', bottom: 24, right: 24, width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 6, elevation: 8 },
});
