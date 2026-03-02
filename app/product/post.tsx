import { useColorScheme } from '@/components/useColorScheme';
import { Colors } from '@/constants/Colors';
import { auth, db, storage } from '@/lib/firebase';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import * as ImagePicker from 'expo-image-picker';
import { Stack, router } from 'expo-router';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const CATEGORIES = ['Seeds', 'Fertilizer', 'Livestock', 'Tools', 'Grains', 'Vegetables'];

export default function PostProductScreen() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];

    const [productName, setProductName] = useState('');
    const [price, setPrice] = useState('');
    const [category, setCategory] = useState('');
    const [quantity, setQuantity] = useState('');
    const [location, setLocation] = useState('');
    const [description, setDescription] = useState('');
    const [images, setImages] = useState<string[]>([]);
    const [showCategories, setShowCategories] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const selectPhotos = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            allowsMultipleSelection: true,
            selectionLimit: 5,
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            quality: 0.7,
        });
        if (!result.canceled) {
            const uris = result.assets.map((a: ImagePicker.ImagePickerAsset) => a.uri).slice(0, 5);
            setImages(uris);
        }
    };

    const uploadImage = async (uri: string, uid: string, index: number) => {
        const response = await fetch(uri);
        const blob = await response.blob();
        const storageRef = ref(storage, `products/${uid}/${Date.now()}-${index}.jpg`);
        await uploadBytes(storageRef, blob);
        return getDownloadURL(storageRef);
    };

    const handlePost = async () => {
        const user = auth.currentUser;
        if (!user) {
            Alert.alert('Not signed in', 'Please log in again.');
            return;
        }
        if (!productName.trim() || !price.trim() || !category || !quantity.trim() || !location.trim()) {
            Alert.alert('Missing info', 'Please fill in product name, price, category, quantity, and location.');
            return;
        }

        setSubmitting(true);
        try {
            const priceValue = parseFloat(price);
            if (Number.isNaN(priceValue)) {
                throw new Error('Price must be a number');
            }

            let photoUrls: string[] = [];
            if (images.length) {
                photoUrls = await Promise.all(images.map((uri, idx) => uploadImage(uri, user.uid, idx)));
            }

            await addDoc(collection(db, 'products'), {
                ownerId: user.uid,
                name: productName.trim(),
                price: priceValue,
                currency: 'NGN',
                category,
                quantity: quantity.trim(),
                location: location.trim(),
                description: description.trim(),
                photos: photoUrls,
                createdAt: serverTimestamp(),
            });

            Alert.alert('Success', 'Product posted to marketplace.');
            router.back();
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to post product';
            Alert.alert('Error', message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            <Stack.Screen options={{ title: 'Post a New Product', presentation: 'modal' }} />
            <ScrollView
                style={[styles.container, { backgroundColor: theme.background }]}
                contentContainerStyle={styles.contentContainer}
                keyboardShouldPersistTaps="handled"
            >
                {/* Photo Upload Area */}
                <View style={[styles.photoArea, { backgroundColor: theme.card, borderColor: theme.border }]}>
                    <View style={[styles.cameraCircle, { backgroundColor: '#E8F7EC' }]}>
                        <FontAwesome name="camera" size={28} color={theme.primary} />
                        <View style={[styles.cameraBadge, { backgroundColor: theme.primary }]}>
                            <FontAwesome name="plus" size={10} color="#fff" />
                        </View>
                    </View>
                    <Text style={[styles.photoTitle, { color: theme.text }]}>Add Product Photos</Text>
                    <Text style={[styles.photoSub, { color: theme.tabIconDefault }]}>Take or upload up to 5 photos of your produce</Text>
                    <TouchableOpacity style={[styles.selectPhotosBtn, { backgroundColor: theme.primary }]} onPress={selectPhotos} disabled={submitting}>
                        <Text style={styles.selectPhotosBtnText}>Select Photos</Text>
                    </TouchableOpacity>
                    {images.length > 0 && (
                        <View style={styles.previewRow}>
                            {images.map((uri) => (
                                <Image key={uri} source={{ uri }} style={styles.previewImage} />
                            ))}
                        </View>
                    )}
                </View>

                {/* Product Name */}
                <Text style={[styles.label, { color: theme.text }]}>Product Name</Text>
                <TextInput
                    value={productName}
                    onChangeText={setProductName}
                    style={[styles.input, { backgroundColor: theme.card, borderColor: theme.border, color: theme.text }]}
                    placeholder="e.g. Fresh Organic Tomatoes"
                    placeholderTextColor={theme.tabIconDefault}
                />

                {/* Price + Currency Row */}
                <View style={styles.row}>
                    <View style={styles.halfField}>
                        <Text style={[styles.label, { color: theme.text }]}>Price</Text>
                        <TextInput
                            value={price}
                            onChangeText={setPrice}
                            style={[styles.input, { backgroundColor: theme.card, borderColor: theme.border, color: theme.text }]}
                            placeholder="0.00"
                            placeholderTextColor={theme.tabIconDefault}
                            keyboardType="numeric"
                        />
                    </View>
                    <View style={[styles.halfField, { marginLeft: 12 }]}>
                        <Text style={[styles.label, { color: theme.text }]}>Currency</Text>
                        <View style={[styles.input, styles.currencyBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
                            <Text style={{ color: theme.text, fontSize: 15 }}>{'\u20A6'} (NGN)</Text>
                            <FontAwesome name="chevron-down" size={12} color={theme.tabIconDefault} />
                        </View>
                    </View>
                </View>

                {/* Category + Quantity Row */}
                <View style={styles.row}>
                    <View style={styles.halfField}>
                        <Text style={[styles.label, { color: theme.text }]}>Category</Text>
                        <TouchableOpacity
                            style={[styles.input, styles.currencyBox, { backgroundColor: theme.card, borderColor: theme.border }]}
                            onPress={() => setShowCategories(!showCategories)}
                        >
                            <Text style={{ color: category ? theme.text : theme.tabIconDefault, fontSize: 15 }}>
                                {category || 'Select Category'}
                            </Text>
                            <FontAwesome name="chevron-down" size={12} color={theme.tabIconDefault} />
                        </TouchableOpacity>
                        {showCategories && (
                            <View style={[styles.dropdown, { backgroundColor: theme.card, borderColor: theme.border }]}>
                                {CATEGORIES.map((cat) => (
                                    <TouchableOpacity
                                        key={cat}
                                        style={styles.dropdownItem}
                                        onPress={() => { setCategory(cat); setShowCategories(false); }}
                                    >
                                        <Text style={{ color: theme.text, fontSize: 14 }}>{cat}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}
                    </View>
                    <View style={[styles.halfField, { marginLeft: 12 }]}>
                        <Text style={[styles.label, { color: theme.text }]}>Quantity</Text>
                        <TextInput
                            value={quantity}
                            onChangeText={setQuantity}
                            style={[styles.input, { backgroundColor: theme.card, borderColor: theme.border, color: theme.text }]}
                            placeholder="e.g. 50kg"
                            placeholderTextColor={theme.tabIconDefault}
                        />
                    </View>
                </View>

                {/* Location */}
                <Text style={[styles.label, { color: theme.text }]}>Location</Text>
                <View style={[styles.input, styles.locationRow, { backgroundColor: theme.card, borderColor: theme.border }]}>
                    <FontAwesome name="map-marker" size={16} color={theme.primary} style={{ marginRight: 10 }} />
                    <TextInput
                        value={location}
                        onChangeText={setLocation}
                        style={[styles.locationInput, { color: theme.text }]}
                        placeholder="Select your farm location"
                        placeholderTextColor={theme.tabIconDefault}
                    />
                    <TouchableOpacity>
                        <FontAwesome name="crosshairs" size={18} color={theme.primary} />
                    </TouchableOpacity>
                </View>

                {/* Description */}
                <Text style={[styles.label, { color: theme.text }]}>Description (Optional)</Text>
                <TextInput
                    value={description}
                    onChangeText={setDescription}
                    style={[styles.input, styles.textArea, { backgroundColor: theme.card, borderColor: theme.border, color: theme.text }]}
                    placeholder="Tell buyers more about your produce..."
                    placeholderTextColor={theme.tabIconDefault}
                    multiline
                    textAlignVertical="top"
                />

                {/* Submit */}
                <TouchableOpacity style={[styles.submitButton, { backgroundColor: submitting ? '#9BCBA7' : theme.primary }]} onPress={handlePost} disabled={submitting}>
                    {submitting ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <>
                            <FontAwesome name="send" size={16} color="#fff" style={{ marginRight: 10 }} />
                            <Text style={styles.submitText}>Post to Marketplace</Text>
                        </>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    contentContainer: {
        padding: 20,
        paddingBottom: 40,
    },
    photoArea: {
        borderRadius: 14,
        borderWidth: 1,
        borderStyle: 'dashed',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 28,
        paddingHorizontal: 20,
        marginBottom: 24,
    },
    previewRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
    previewImage: { width: 60, height: 60, borderRadius: 10, backgroundColor: '#e1e1e1' },
    cameraCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 14,
        position: 'relative',
    },
    cameraBadge: {
        position: 'absolute',
        top: 0,
        right: 0,
        width: 20,
        height: 20,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    photoTitle: {
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 4,
    },
    photoSub: {
        fontSize: 13,
        textAlign: 'center',
        marginBottom: 16,
        lineHeight: 18,
    },
    selectPhotosBtn: {
        paddingHorizontal: 24,
        paddingVertical: 10,
        borderRadius: 20,
    },
    selectPhotosBtnText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 14,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
    },
    input: {
        height: 52,
        borderRadius: 12,
        borderWidth: 1,
        paddingHorizontal: 16,
        fontSize: 15,
        marginBottom: 18,
    },
    row: {
        flexDirection: 'row',
    },
    halfField: {
        flex: 1,
    },
    currencyBox: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    dropdown: {
        borderRadius: 12,
        borderWidth: 1,
        marginTop: -14,
        marginBottom: 18,
        overflow: 'hidden',
    },
    dropdownItem: {
        paddingVertical: 12,
        paddingHorizontal: 16,
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    locationInput: {
        flex: 1,
        fontSize: 15,
        height: 52,
    },
    textArea: {
        height: 110,
        paddingTop: 14,
        textAlignVertical: 'top',
    },
    submitButton: {
        height: 56,
        borderRadius: 28,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 8,
    },
    submitText: {
        color: '#fff',
        fontWeight: '800',
        fontSize: 16,
    },
});
