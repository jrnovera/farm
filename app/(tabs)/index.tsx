import { auth, db } from '@/lib/firebase';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Link, router } from 'expo-router';
import { onAuthStateChanged } from 'firebase/auth';
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  increment,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Comment = {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: any;
};

type Discussion = {
  id: string;
  authorId: string;
  authorName: string;
  title: string;
  body: string;
  category: string;
  photo: string | null;
  likes: number;
  likedBy: string[];
  replies: number;
  createdAt: any;
};

const CATEGORY_META: Record<string, { label: string; icon: string; color: string }> = {
  crops: { label: 'Crops', icon: 'leaf', color: '#16C65A' },
  regions: { label: 'Regions', icon: 'globe', color: '#3B82F6' },
  problems: { label: 'Problems', icon: 'bug', color: '#EF4444' },
  ask: { label: 'Ask a Question', icon: 'question-circle', color: '#F59E0B' },
  knowledge: { label: 'Knowledge Sharing', icon: 'lightbulb-o', color: '#8B5CF6' },
  expert: { label: 'Expert Responses', icon: 'graduation-cap', color: '#06B6D4' },
  moderation: { label: 'Moderation', icon: 'shield', color: '#64748B' },
  reporting: { label: 'Report Misinformation', icon: 'flag', color: '#DC2626' },
};

const FILTERS = ['All', 'Crops', 'Problems', 'Ask', 'Knowledge', 'Expert'];

function timeAgo(ts: any): string {
  if (!ts?.toDate) return '';
  const diff = Date.now() - ts.toDate().getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function DashboardScreen() {
  const [posts, setPosts] = useState<Discussion[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [currentUid, setCurrentUid] = useState<string | null>(null);
  const [currentName, setCurrentName] = useState('Anonymous Farmer');
  const [expandedComments, setExpandedComments] = useState<string | null>(null);
  const [comments, setComments] = useState<Record<string, Comment[]>>({});
  const [commentText, setCommentText] = useState('');

  // Track auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUid(user.uid);
        setCurrentName(user.displayName || user.email || 'Anonymous Farmer');
      } else {
        setCurrentUid(null);
      }
    });
    return unsub;
  }, []);

  // Subscribe to discussions
  useEffect(() => {
    const q = query(collection(db, 'discussions'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      const items: Discussion[] = snap.docs.map((d) => ({
        ...(d.data() as Omit<Discussion, 'id'>),
        id: d.id,
        likedBy: d.data().likedBy ?? [],
      }));
      setPosts(items);
      setLoading(false);
    });
    return unsub;
  }, []);

  // Like toggle
  const toggleLike = async (postId: string, likedBy: string[]) => {
    if (!currentUid) {
      Alert.alert('Not signed in', 'Please log in to like posts.');
      return;
    }
    const ref = doc(db, 'discussions', postId);
    const alreadyLiked = likedBy.includes(currentUid);
    await updateDoc(ref, {
      likedBy: alreadyLiked ? arrayRemove(currentUid) : arrayUnion(currentUid),
      likes: increment(alreadyLiked ? -1 : 1),
    });
  };

  // Load comments for a post
  const loadComments = (postId: string) => {
    if (expandedComments === postId) {
      setExpandedComments(null);
      return;
    }
    setExpandedComments(postId);
    const q = query(
      collection(db, 'discussions', postId, 'comments'),
      orderBy('createdAt', 'asc')
    );
    onSnapshot(q, (snap) => {
      const items: Comment[] = snap.docs.map((d) => ({
        ...(d.data() as Omit<Comment, 'id'>),
        id: d.id,
      }));
      setComments((prev) => ({ ...prev, [postId]: items }));
    });
  };

  // Post a comment
  const postComment = async (postId: string) => {
    if (!currentUid) {
      Alert.alert('Not signed in', 'Please log in to comment.');
      return;
    }
    if (!commentText.trim()) return;
    await addDoc(collection(db, 'discussions', postId, 'comments'), {
      authorId: currentUid,
      authorName: currentName,
      text: commentText.trim(),
      createdAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'discussions', postId), {
      replies: increment(1),
    });
    setCommentText('');
  };

  const filtered = posts.filter((p) => {
    const matchCat = activeFilter === 'All' || p.category === activeFilter.toLowerCase();
    const matchSearch =
      !search.trim() ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.body.toLowerCase().includes(search.toLowerCase()) ||
      p.authorName.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <SafeAreaView style={st.safe}>
      <ScrollView contentContainerStyle={st.scroll} showsVerticalScrollIndicator={false}>
        {/* Search */}
        <View style={st.searchBar}>
          <FontAwesome name="search" size={16} color="#A0ACA0" style={{ marginRight: 10 }} />
          <TextInput
            placeholder="Search discussions..."
            placeholderTextColor="#A0ACA0"
            style={st.searchInput}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* Filters */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.filterRow}>
          {FILTERS.map((f) => {
            const active = activeFilter === f;
            return (
              <TouchableOpacity
                key={f}
                onPress={() => setActiveFilter(f)}
                style={[st.chip, active && st.chipActive]}
              >
                <Text style={[st.chipText, active && st.chipTextActive]}>{f}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Tip Banner */}
        <TouchableOpacity style={st.tipBanner} activeOpacity={0.8}>
          <View style={st.tipLeft}>
            <View style={st.tipBadge}>
              <Text style={st.tipBadgeText}>FARMING TIP</Text>
            </View>
            <Text style={st.tipBody} numberOfLines={2}>
              Learn how to store maize for up to 12 months in our latest tutorial.
            </Text>
          </View>
          <FontAwesome name="chevron-right" size={14} color="#16C65A" />
        </TouchableOpacity>

        {/* Loading */}
        {loading && (
          <View style={st.center}>
            <ActivityIndicator size="large" color="#16C65A" />
          </View>
        )}

        {/* Empty */}
        {!loading && filtered.length === 0 && (
          <View style={st.center}>
            <FontAwesome name="comments-o" size={48} color="#D0D8D0" />
            <Text style={st.emptyTitle}>No discussions yet</Text>
            <Text style={st.emptyDesc}>Be the first to start a conversation!</Text>
          </View>
        )}

        {/* Discussion Feed */}
        {filtered.map((p) => {
          const cat = CATEGORY_META[p.category];
          const liked = currentUid ? (p.likedBy ?? []).includes(currentUid) : false;
          const initials = p.authorName
            .split(' ')
            .map((w) => w[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();
          const showComments = expandedComments === p.id;
          const postComments = comments[p.id] ?? [];

          const isOwnPost = currentUid === p.authorId;

          return (
            <View key={p.id} style={st.card}>
              {/* Author Header — tappable to view profile */}
              <TouchableOpacity
                style={st.authorRow}
                activeOpacity={0.7}
                onPress={() => router.push(`/user/${p.authorId}` as any)}
              >
                <View style={[st.avatarCircle, { backgroundColor: (cat?.color ?? '#16C65A') + '20' }]}>
                  <Text style={[st.avatarText, { color: cat?.color ?? '#16C65A' }]}>{initials}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={st.authorName}>{p.authorName}</Text>
                  <Text style={st.timeText}>{timeAgo(p.createdAt)}</Text>
                </View>
                {cat && (
                  <View style={[st.catBadge, { backgroundColor: cat.color + '15' }]}>
                    <FontAwesome name={cat.icon as any} size={11} color={cat.color} style={{ marginRight: 5 }} />
                    <Text style={[st.catBadgeText, { color: cat.color }]}>{cat.label}</Text>
                  </View>
                )}
              </TouchableOpacity>

              {/* Photo */}
              {p.photo ? (
                <Image source={{ uri: p.photo }} style={st.postImage} />
              ) : null}

              {/* Content */}
              <View style={st.cardBody}>
                <Text style={st.postTitle}>{p.title}</Text>
                <Text style={st.postBody} numberOfLines={4}>{p.body}</Text>

                {/* Profile + Message Row */}
                <View style={st.profileMsgRow}>
                  <TouchableOpacity
                    style={st.profileBtn}
                    onPress={() => router.push(`/user/${p.authorId}` as any)}
                  >
                    <FontAwesome name="user" size={13} color="#16C65A" style={{ marginRight: 6 }} />
                    <Text style={st.profileBtnText}>View Profile</Text>
                  </TouchableOpacity>

                  {!isOwnPost && (
                    <TouchableOpacity
                      style={st.msgBtn}
                      onPress={() =>
                        router.push(
                          `/chat/${p.authorId}?name=${encodeURIComponent(p.authorName)}` as any
                        )
                      }
                    >
                      <FontAwesome name="envelope" size={13} color="#fff" style={{ marginRight: 6 }} />
                      <Text style={st.msgBtnText}>Message</Text>
                    </TouchableOpacity>
                  )}
                </View>

                {/* Actions */}
                <View style={st.actionsRow}>
                  <TouchableOpacity style={st.actionBtn} onPress={() => toggleLike(p.id, p.likedBy ?? [])}>
                    <FontAwesome name={liked ? 'heart' : 'heart-o'} size={16} color="#E04949" />
                    <Text style={st.actionCount}>{p.likes}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={st.actionBtn} onPress={() => loadComments(p.id)}>
                    <FontAwesome name="comment-o" size={16} color={showComments ? '#16C65A' : '#8C9A8C'} />
                    <Text style={st.actionCount}>{p.replies}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={st.actionBtn}>
                    <FontAwesome name="share-alt" size={15} color="#8C9A8C" />
                  </TouchableOpacity>
                  <TouchableOpacity style={[st.actionBtn, { marginLeft: 'auto' }]}>
                    <FontAwesome name="bookmark-o" size={16} color="#8C9A8C" />
                  </TouchableOpacity>
                </View>

                {/* Comments Section */}
                {showComments && (
                  <View style={st.commentsSection}>
                    {postComments.length === 0 && (
                      <Text style={st.noComments}>No comments yet. Be the first!</Text>
                    )}
                    {postComments.map((c) => (
                      <View key={c.id} style={st.commentRow}>
                        <View style={st.commentAvatar}>
                          <Text style={st.commentAvatarText}>
                            {c.authorName.charAt(0).toUpperCase()}
                          </Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={st.commentAuthor}>{c.authorName}</Text>
                            <Text style={st.commentTime}>{timeAgo(c.createdAt)}</Text>
                          </View>
                          <Text style={st.commentText}>{c.text}</Text>
                        </View>
                      </View>
                    ))}

                    {/* Comment Input */}
                    <View style={st.commentInputRow}>
                      <TextInput
                        style={st.commentInput}
                        placeholder="Write a comment..."
                        placeholderTextColor="#A0ACA0"
                        value={expandedComments === p.id ? commentText : ''}
                        onChangeText={setCommentText}
                      />
                      <TouchableOpacity
                        style={st.sendBtn}
                        onPress={() => postComment(p.id)}
                      >
                        <FontAwesome name="send" size={14} color="#fff" />
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* FAB */}
      <Link href="/community/post" asChild>
        <TouchableOpacity style={st.fab} activeOpacity={0.9}>
          <FontAwesome name="plus" size={22} color="#fff" />
        </TouchableOpacity>
      </Link>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF' },
  scroll: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 30 },

  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F7F5',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 46,
    marginBottom: 14,
  },
  searchInput: { flex: 1, fontSize: 14, color: '#1C1C1E' },

  filterRow: { gap: 8, marginBottom: 14 },
  chip: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 20, backgroundColor: '#F0F4F0' },
  chipActive: { backgroundColor: '#16C65A' },
  chipText: { fontSize: 13, fontWeight: '700', color: '#6B7A6B' },
  chipTextActive: { color: '#fff' },

  tipBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F7EC',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 18,
  },
  tipLeft: { flex: 1, marginRight: 10 },
  tipBadge: { alignSelf: 'flex-start', backgroundColor: 'rgba(22,198,90,0.15)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginBottom: 6 },
  tipBadgeText: { color: '#16C65A', fontWeight: '800', fontSize: 11, letterSpacing: 0.5 },
  tipBody: { color: '#2E3A2E', fontSize: 13, lineHeight: 19, fontWeight: '500' },

  center: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: '#6B7A6B', marginTop: 14 },
  emptyDesc: { fontSize: 13, color: '#A0ACA0', marginTop: 4 },

  card: {
    backgroundColor: '#fff',
    borderRadius: 18,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
    overflow: 'hidden',
  },

  authorRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingTop: 14, paddingBottom: 10 },
  avatarCircle: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  avatarText: { fontWeight: '800', fontSize: 14 },
  authorName: { fontSize: 14, fontWeight: '700', color: '#1C1C1E' },
  timeText: { fontSize: 11, color: '#A0ACA0', marginTop: 1 },

  catBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  catBadgeText: { fontSize: 11, fontWeight: '700' },

  postImage: { width: '100%', height: 200, backgroundColor: '#E5E7EB' },

  cardBody: { padding: 14 },
  postTitle: { fontSize: 16, fontWeight: '800', color: '#1C1C1E', marginBottom: 4 },
  postBody: { fontSize: 13, lineHeight: 20, color: '#6B7A6B', marginBottom: 12 },

  profileMsgRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 10 },
  profileBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8F7EC',
    borderRadius: 12,
    paddingVertical: 10,
  },
  profileBtnText: { fontSize: 13, fontWeight: '700', color: '#16C65A' },
  msgBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#16C65A',
    borderRadius: 12,
    paddingVertical: 10,
  },
  msgBtnText: { fontSize: 13, fontWeight: '700', color: '#fff' },

  actionsRow: { flexDirection: 'row', alignItems: 'center', paddingTop: 8, borderTopWidth: 1, borderTopColor: '#F0F2F0' },
  actionBtn: { flexDirection: 'row', alignItems: 'center', marginRight: 20, paddingVertical: 4 },
  actionCount: { marginLeft: 6, fontSize: 13, fontWeight: '600', color: '#5A665A' },

  commentsSection: { marginTop: 12, borderTopWidth: 1, borderTopColor: '#F0F2F0', paddingTop: 12 },
  noComments: { fontSize: 13, color: '#A0ACA0', textAlign: 'center', marginBottom: 12 },
  commentRow: { flexDirection: 'row', marginBottom: 12 },
  commentAvatar: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#E8F7EC', alignItems: 'center', justifyContent: 'center', marginRight: 8, marginTop: 2 },
  commentAvatarText: { fontSize: 12, fontWeight: '800', color: '#16C65A' },
  commentAuthor: { fontSize: 13, fontWeight: '700', color: '#1C1C1E' },
  commentTime: { fontSize: 11, color: '#A0ACA0', marginLeft: 8 },
  commentText: { fontSize: 13, color: '#5A665A', lineHeight: 18, marginTop: 2 },
  commentInputRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  commentInput: { flex: 1, backgroundColor: '#F5F7F5', borderRadius: 20, paddingHorizontal: 14, height: 38, fontSize: 13, color: '#1C1C1E' },
  sendBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#16C65A', alignItems: 'center', justifyContent: 'center', marginLeft: 8 },

  fab: {
    position: 'absolute',
    right: 18,
    bottom: 20,
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#16C65A',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#16C65A',
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
});
