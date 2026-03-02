import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { useColorScheme } from '@/components/useColorScheme';
import { Colors } from '@/constants/Colors';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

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
  description?: string;
};

export default function ProductDetail() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const snap = await getDoc(doc(db, 'products', String(id)));
        if (snap.exists()) {
          const data = snap.data() as Product;
          setProduct({ ...data, id: snap.id });
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  return (
    <>
      <Stack.Screen options={{ title: product?.name || 'Product Details' }} />
      <ScrollView style={[styles.container, { backgroundColor: theme.background }]} contentContainerStyle={styles.content}>
        {loading ? (
          <View style={styles.centerBox}><ActivityIndicator color={theme.primary} /></View>
        ) : !product ? (
          <View style={styles.centerBox}><Text style={{ color: theme.text }}>Product not found.</Text></View>
        ) : (
          <>
            <View style={styles.imageWrap}>
              <Image source={{ uri: product.image || 'https://via.placeholder.com/500' }} style={styles.image} />
              {product.badge && (
                <View style={[styles.badge, { backgroundColor: product.badge === 'ECO FRIENDLY' ? theme.primary : '#FF6B00' }]}>
                  <Text style={styles.badgeText}>{product.badge}</Text>
                </View>
              )}
            </View>

            <Text style={[styles.name, { color: theme.text }]}>{product.name || 'Untitled product'}</Text>
            <Text style={[styles.price, { color: theme.primary }]}>{product.price ? `$${Number(product.price).toLocaleString()}` : 'Price not set'}</Text>

            <View style={styles.metaRow}>
              <FontAwesome name="map-marker" size={14} color={theme.tabIconDefault} />
              <Text style={[styles.metaText, { color: theme.tabIconDefault }]}>{product.location || 'Location not set'}</Text>
            </View>
            {(product.rating || product.reviews) && (
              <View style={styles.metaRow}>
                <FontAwesome name="star" size={14} color="#FFC107" />
                <Text style={[styles.metaText, { color: theme.text }]}> {product.rating ?? '-'} ({product.reviews ?? 0} reviews)</Text>
              </View>
            )}
            <View style={styles.metaRow}>
              <FontAwesome name="tag" size={14} color={theme.tabIconDefault} />
              <Text style={[styles.metaText, { color: theme.tabIconDefault }]}>{product.category || 'Uncategorized'}</Text>
            </View>

            <Text style={[styles.sectionTitle, { color: theme.text }]}>Description</Text>
            <Text style={[styles.description, { color: theme.text }]}>
              {product.description || 'No description provided.'}
            </Text>

            <TouchableOpacity style={[styles.cta, { backgroundColor: theme.primary }]} activeOpacity={0.9}>
              <FontAwesome name="shopping-cart" size={18} color="#fff" style={{ marginRight: 10 }} />
              <Text style={styles.ctaText}>Add to Cart</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 },
  imageWrap: { borderRadius: 16, overflow: 'hidden', marginBottom: 16, position: 'relative' },
  image: { width: '100%', height: 260, backgroundColor: '#E5E7EB' },
  badge: { position: 'absolute', top: 14, left: 14, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  badgeText: { color: '#fff', fontWeight: '800', fontSize: 11 },
  name: { fontSize: 20, fontWeight: '900', marginBottom: 6 },
  price: { fontSize: 22, fontWeight: '900', marginBottom: 10 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  metaText: { fontSize: 14, marginLeft: 6 },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginTop: 14, marginBottom: 6 },
  description: { fontSize: 14, lineHeight: 20 },
  cta: { marginTop: 22, borderRadius: 14, paddingVertical: 14, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
  ctaText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
