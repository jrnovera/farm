import { auth, db } from '@/lib/firebase';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, doc, getDoc, getDocs, orderBy, query, where } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type UserProfile = {
  name: string;
  email: string;
  role: string;
};

type Post = {
  id: string;
  title: string;
  body: string;
  category: string;
  photo: string | null;
  likes: number;
  replies: number;
  createdAt: any;
};

const CAT_COLORS: Record<string, string> = {
  crops: '#16C65A',
  regions: '#3B82F6',
  problems: '#EF4444',
  ask: '#F59E0B',
  knowledge: '#8B5CF6',
  expert: '#06B6D4',
  moderation: '#64748B',
  reporting: '#DC2626',
};

export default function UserProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUid, setCurrentUid] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setCurrentUid(u?.uid ?? null);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        // Fetch user profile
        const snap = await getDoc(doc(db, 'users', id));
        if (snap.exists()) {
          const d = snap.data();
          setProfile({ name: d.name ?? 'Farmer', email: d.email ?? '', role: d.role ?? 'buyer' });
        } else {
          setProfile({ name: 'Unknown User', email: '', role: 'buyer' });
        }

        // Fetch user's posts
        const q = query(
          collection(db, 'discussions'),
          where('authorId', '==', id),
          orderBy('createdAt', 'desc')
        );
        const qSnap = await getDocs(q);
        const items: Post[] = qSnap.docs.map((d) => ({
          ...(d.data() as Omit<Post, 'id'>),
          id: d.id,
        }));
        setPosts(items);
      } catch (e) {
        console.error('Profile load error:', e);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const isOwnProfile = currentUid === id;
  const initials = (profile?.name ?? 'U')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  if (loading) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView style={st.safe}>
          <View style={st.loadCenter}>
            <ActivityIndicator size="large" color="#16C65A" />
          </View>
        </SafeAreaView>
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={st.safe}>
        {/* Header */}
        <View style={st.header}>
          <TouchableOpacity onPress={() => router.back()} style={st.backBtn}>
            <FontAwesome name="arrow-left" size={18} color="#1C1C1E" />
          </TouchableOpacity>
          <Text style={st.headerTitle}>Profile</Text>
          <View style={{ width: 36 }} />
        </View>

        <ScrollView contentContainerStyle={st.scroll} showsVerticalScrollIndicator={false}>
          {/* Profile Card */}
          <View style={st.profileCard}>
            <View style={st.avatarLarge}>
              <Text style={st.avatarLargeText}>{initials}</Text>
            </View>
            <Text style={st.profileName}>{profile?.name}</Text>
            {profile?.email ? <Text style={st.profileEmail}>{profile.email}</Text> : null}
            <View style={st.roleBadge}>
              <Text style={st.roleText}>{(profile?.role ?? 'buyer').toUpperCase()}</Text>
            </View>

            {/* Stats */}
            <View style={st.statsRow}>
              <View style={st.statItem}>
                <Text style={st.statNum}>{posts.length}</Text>
                <Text style={st.statLabel}>Posts</Text>
              </View>
              <View style={st.statDivider} />
              <View style={st.statItem}>
                <Text style={st.statNum}>{posts.reduce((a, p) => a + (p.likes ?? 0), 0)}</Text>
                <Text style={st.statLabel}>Likes</Text>
              </View>
              <View style={st.statDivider} />
              <View style={st.statItem}>
                <Text style={st.statNum}>{posts.reduce((a, p) => a + (p.replies ?? 0), 0)}</Text>
                <Text style={st.statLabel}>Replies</Text>
              </View>
            </View>

            {/* Message button (hidden if own profile) */}
            {!isOwnProfile && (
              <TouchableOpacity
                style={st.messageBtn}
                onPress={() => router.push(`/chat/${id}?name=${encodeURIComponent(profile?.name ?? 'User')}` as any)}
              >
                <FontAwesome name="envelope" size={15} color="#fff" style={{ marginRight: 8 }} />
                <Text style={st.messageBtnText}>Message {profile?.name?.split(' ')[0]}</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* User's Posts */}
          <Text style={st.sectionTitle}>
            {isOwnProfile ? 'Your Posts' : `Posts by ${profile?.name?.split(' ')[0]}`}
          </Text>

          {posts.length === 0 && (
            <View style={st.emptyWrap}>
              <FontAwesome name="comments-o" size={40} color="#D0D8D0" />
              <Text style={st.emptyText}>No posts yet</Text>
            </View>
          )}

          {posts.map((p) => (
            <View key={p.id} style={st.postCard}>
              {p.photo && <Image source={{ uri: p.photo }} style={st.postImage} />}
              <View style={st.postInfo}>
                <View style={[st.catDot, { backgroundColor: CAT_COLORS[p.category] ?? '#16C65A' }]} />
                <Text style={st.postTitle} numberOfLines={2}>{p.title}</Text>
              </View>
              <Text style={st.postBody} numberOfLines={2}>{p.body}</Text>
              <View style={st.postMeta}>
                <View style={st.metaItem}>
                  <FontAwesome name="heart" size={12} color="#E04949" />
                  <Text style={st.metaText}>{p.likes}</Text>
                </View>
                <View style={st.metaItem}>
                  <FontAwesome name="comment" size={12} color="#8C9A8C" />
                  <Text style={st.metaText}>{p.replies}</Text>
                </View>
              </View>
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const st = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  loadCenter: { flex: 1, alignItems: 'center', justifyContent: 'center' },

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

  profileCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
    marginBottom: 24,
  },
  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E8F7EC',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarLargeText: { fontSize: 28, fontWeight: '800', color: '#16C65A' },
  profileName: { fontSize: 22, fontWeight: '800', color: '#1C1C1E' },
  profileEmail: { fontSize: 13, color: '#A0ACA0', marginTop: 4 },
  roleBadge: { marginTop: 8, backgroundColor: '#E8F7EC', paddingHorizontal: 14, paddingVertical: 4, borderRadius: 12 },
  roleText: { color: '#16C65A', fontWeight: '800', fontSize: 11, letterSpacing: 1 },

  statsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 20 },
  statItem: { alignItems: 'center', paddingHorizontal: 20 },
  statNum: { fontSize: 20, fontWeight: '800', color: '#1C1C1E' },
  statLabel: { fontSize: 12, color: '#A0ACA0', marginTop: 2 },
  statDivider: { width: 1, height: 30, backgroundColor: '#F0F2F0' },

  messageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#16C65A',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 28,
    marginTop: 20,
    width: '100%',
  },
  messageBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },

  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#1C1C1E', marginBottom: 14 },

  emptyWrap: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { fontSize: 14, color: '#A0ACA0', marginTop: 10 },

  postCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  postImage: { width: '100%', height: 140, borderRadius: 12, marginBottom: 10, backgroundColor: '#E5E7EB' },
  postInfo: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  catDot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  postTitle: { fontSize: 15, fontWeight: '700', color: '#1C1C1E', flex: 1 },
  postBody: { fontSize: 13, lineHeight: 18, color: '#6B7A6B', marginBottom: 10 },
  postMeta: { flexDirection: 'row', alignItems: 'center' },
  metaItem: { flexDirection: 'row', alignItems: 'center', marginRight: 16 },
  metaText: { marginLeft: 5, fontSize: 12, fontWeight: '600', color: '#8C9A8C' },
});
