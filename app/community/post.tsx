import { useColorScheme } from '@/components/useColorScheme';
import { Colors } from '@/constants/Colors';
import { auth, db, storage } from '@/lib/firebase';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import * as ImagePicker from 'expo-image-picker';
import { Stack, router } from 'expo-router';
import { onAuthStateChanged } from 'firebase/auth';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const CATEGORIES = [
  { key: 'crops', label: 'Crops', icon: 'leaf', color: '#16C65A' },
  { key: 'regions', label: 'Regions', icon: 'globe', color: '#3B82F6' },
  { key: 'problems', label: 'Problems', icon: 'bug', color: '#EF4444' },
  { key: 'ask', label: 'Ask a Question', icon: 'question-circle', color: '#F59E0B' },
  { key: 'knowledge', label: 'Knowledge Sharing', icon: 'lightbulb-o', color: '#8B5CF6' },
  { key: 'expert', label: 'Expert Responses', icon: 'graduation-cap', color: '#06B6D4' },
  { key: 'moderation', label: 'Moderation', icon: 'shield', color: '#64748B' },
  { key: 'reporting', label: 'Report Misinformation', icon: 'flag', color: '#DC2626' },
];

export default function CommunityPostScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uid, setUid] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState('Anonymous Farmer');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUid(user.uid);
        setDisplayName(user.displayName || user.email || 'Anonymous Farmer');
      }
    });
    return unsub;
  }, []);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsMultipleSelection: false,
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });
    if (!result.canceled && result.assets.length > 0) {
      setImage(result.assets[0].uri);
    }
  };

  const removeImage = () => setImage(null);

  const uploadImage = async (uri: string, uid: string) => {
    const response = await fetch(uri);
    const blob = await response.blob();
    const storageRef = ref(storage, `discussions/${uid}/${Date.now()}.jpg`);
    await uploadBytes(storageRef, blob);
    return getDownloadURL(storageRef);
  };

  const handlePost = async () => {
    if (!uid) {
      Alert.alert('Not signed in', 'Please log in to post.');
      return;
    }
    if (!title.trim()) {
      Alert.alert('Missing title', 'Please add a title for your post.');
      return;
    }
    if (!selectedCategory) {
      Alert.alert('No category', 'Please select a discussion category.');
      return;
    }
    if (!body.trim()) {
      Alert.alert('Missing content', 'Please write something in your post.');
      return;
    }

    setSubmitting(true);
    try {
      let photoUrl: string | null = null;
      if (image) {
        photoUrl = await uploadImage(image, uid);
      }

      await addDoc(collection(db, 'discussions'), {
        authorId: uid,
        authorName: displayName,
        title: title.trim(),
        body: body.trim(),
        category: selectedCategory,
        photo: photoUrl,
        likes: 0,
        likedBy: [],
        replies: 0,
        createdAt: serverTimestamp(),
      });

      Alert.alert('Posted!', 'Your discussion has been shared with the community.');
      router.back();
    } catch (error) {
      console.error('Post error:', error);
      const message = error instanceof Error ? error.message : 'Failed to post';
      Alert.alert('Error', message);
    } finally {
      setSubmitting(false);
    }
  };

  const activeCat = CATEGORIES.find((c) => c.key === selectedCategory);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={st.safe}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {/* Header */}
          <View style={st.header}>
            <TouchableOpacity onPress={() => router.back()} style={st.backBtn}>
              <FontAwesome name="arrow-left" size={18} color="#1C1C1E" />
            </TouchableOpacity>
            <Text style={st.headerTitle}>New Discussion</Text>
            <View style={{ width: 36 }} />
          </View>

          <ScrollView
            contentContainerStyle={st.scroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Category Selection */}
            <Text style={st.sectionLabel}>Choose a Category</Text>
            <View style={st.catGrid}>
              {CATEGORIES.map((cat) => {
                const isActive = selectedCategory === cat.key;
                return (
                  <TouchableOpacity
                    key={cat.key}
                    style={[
                      st.catChip,
                      { borderColor: isActive ? cat.color : '#E5E7EB' },
                      isActive && { backgroundColor: cat.color + '12' },
                    ]}
                    onPress={() => setSelectedCategory(cat.key)}
                    activeOpacity={0.7}
                  >
                    <View style={[st.catIcon, { backgroundColor: cat.color + '20' }]}>
                      <FontAwesome name={cat.icon as any} size={14} color={cat.color} />
                    </View>
                    <Text
                      style={[
                        st.catLabel,
                        isActive && { color: cat.color, fontWeight: '700' },
                      ]}
                      numberOfLines={1}
                    >
                      {cat.label}
                    </Text>
                    {isActive && (
                      <FontAwesome name="check-circle" size={14} color={cat.color} style={{ marginLeft: 'auto' }} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            {activeCat && (
              <View style={[st.activeBanner, { backgroundColor: activeCat.color + '10', borderLeftColor: activeCat.color }]}>
                <FontAwesome name={activeCat.icon as any} size={14} color={activeCat.color} style={{ marginRight: 8 }} />
                <Text style={[st.activeBannerText, { color: activeCat.color }]}>
                  Posting in: {activeCat.label}
                </Text>
              </View>
            )}

            {/* Title */}
            <Text style={st.sectionLabel}>Title</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              style={st.input}
              placeholder="What's your topic about?"
              placeholderTextColor="#A0ACA0"
              maxLength={120}
            />

            {/* Body */}
            <Text style={st.sectionLabel}>Your Post</Text>
            <TextInput
              value={body}
              onChangeText={setBody}
              style={[st.input, st.textArea]}
              placeholder="Share your experience, question, or knowledge with fellow farmers..."
              placeholderTextColor="#A0ACA0"
              multiline
              textAlignVertical="top"
            />

            {/* Optional Image */}
            <Text style={st.sectionLabel}>
              Photo <Text style={st.optional}>(optional)</Text>
            </Text>
            {image ? (
              <View style={st.imagePreviewWrap}>
                <Image source={{ uri: image }} style={st.imagePreview} />
                <TouchableOpacity style={st.removeImgBtn} onPress={removeImage}>
                  <FontAwesome name="times-circle" size={24} color="#fff" />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity style={st.addImageBtn} onPress={pickImage} activeOpacity={0.7}>
                <View style={st.addImageIcon}>
                  <FontAwesome name="camera" size={20} color="#16C65A" />
                </View>
                <Text style={st.addImageText}>Add a photo to your post</Text>
                <FontAwesome name="plus" size={14} color="#A0ACA0" />
              </TouchableOpacity>
            )}

            {/* Submit */}
            <TouchableOpacity
              style={[st.submitBtn, submitting && { opacity: 0.6 }]}
              onPress={handlePost}
              disabled={submitting}
              activeOpacity={0.85}
            >
              {submitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <FontAwesome name="paper-plane" size={16} color="#fff" style={{ marginRight: 10 }} />
                  <Text style={st.submitText}>Post to Community</Text>
                </>
              )}
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </>
  );
}

const st = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F2F0',
  },
  backBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#F5F7F5', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#1C1C1E' },

  scroll: { padding: 16, paddingBottom: 40 },

  sectionLabel: { fontSize: 15, fontWeight: '700', color: '#1C1C1E', marginBottom: 10, marginTop: 6 },
  optional: { fontSize: 13, fontWeight: '400', color: '#A0ACA0' },

  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '47%' as any,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    backgroundColor: '#FAFBFA',
  },
  catIcon: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  catLabel: { fontSize: 12.5, fontWeight: '600', color: '#5A665A', flex: 1 },

  activeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderLeftWidth: 4,
    marginBottom: 16,
  },
  activeBannerText: { fontSize: 13, fontWeight: '700' },

  input: {
    backgroundColor: '#F5F7F5',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 50,
    fontSize: 15,
    color: '#1C1C1E',
    marginBottom: 16,
  },
  textArea: { height: 130, paddingTop: 14, textAlignVertical: 'top' },

  addImageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F7F5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#D4DCD4',
  },
  addImageIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#E8F7EC', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  addImageText: { flex: 1, fontSize: 14, color: '#6B7A6B', fontWeight: '500' },

  imagePreviewWrap: { position: 'relative', marginBottom: 24, borderRadius: 14, overflow: 'hidden' },
  imagePreview: { width: '100%', height: 200, borderRadius: 14, backgroundColor: '#E5E7EB' },
  removeImgBtn: { position: 'absolute', top: 10, right: 10, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' },

  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#16C65A',
    borderRadius: 14,
    height: 54,
    marginTop: 4,
  },
  submitText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
