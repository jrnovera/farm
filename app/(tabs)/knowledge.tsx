import FontAwesome from '@expo/vector-icons/FontAwesome';
import { ResizeMode, Video } from 'expo-av';
import React, { useRef, useState } from 'react';
import {
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width: SCREEN_W } = Dimensions.get('window');

const VIDEOS = [
  {
    id: '1',
    title: 'How to Plant Eggplant',
    description: 'Step-by-step guide on planting and growing healthy eggplant in your farm.',
    category: 'Vegetables',
    duration: '4:30',
    source: require('@/assets/videos/how-to-plant-egg-plant.mp4'),
  },
  {
    id: '2',
    title: 'Planting Tomatoes',
    description: 'Learn the best practices for planting tomatoes for maximum yield.',
    category: 'Vegetables',
    duration: '3:45',
    source: require('@/assets/videos/planting-tomatos.mp4'),
  },
  {
    id: '3',
    title: 'Rice Farming',
    description: 'Complete tutorial on rice farming from seedbed preparation to harvest.',
    category: 'Cereals',
    duration: '6:10',
    source: require('@/assets/videos/rice-farming.mp4'),
  },
];

const CATEGORIES = ['All', 'Vegetables', 'Cereals'];

export default function KnowledgeScreen() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const videoRefs = useRef<Record<string, Video | null>>({});

  const filtered = VIDEOS.filter(
    (v) => activeFilter === 'All' || v.category === activeFilter
  );

  const handlePlay = async (id: string) => {
    // Pause all other videos
    for (const [key, ref] of Object.entries(videoRefs.current)) {
      if (key !== id && ref) {
        await ref.pauseAsync();
      }
    }
    setPlayingId(id);
  };

  return (
    <SafeAreaView style={st.safe}>
      {/* Header */}
      <View style={st.header}>
        <Text style={st.headerTitle}>Knowledge Hub</Text>
        <Text style={st.headerSub}>Learn farming techniques from expert videos</Text>
      </View>

      <ScrollView contentContainerStyle={st.scroll} showsVerticalScrollIndicator={false}>
        {/* Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={st.filterRow}
        >
          {CATEGORIES.map((f) => {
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

        {/* Video count */}
        <Text style={st.countText}>
          {filtered.length} video{filtered.length !== 1 ? 's' : ''} available
        </Text>

        {/* Video Cards */}
        {filtered.map((video) => {
          const isPlaying = playingId === video.id;
          return (
            <View key={video.id} style={st.card}>
              {/* Video Player */}
              <View style={st.videoWrap}>
                <Video
                  ref={(r) => { videoRefs.current[video.id] = r; }}
                  source={video.source}
                  style={st.video}
                  resizeMode={ResizeMode.CONTAIN}
                  useNativeControls
                  isLooping={false}
                  onPlaybackStatusUpdate={(status) => {
                    if ('isPlaying' in status && status.isPlaying && playingId !== video.id) {
                      handlePlay(video.id);
                    }
                  }}
                />
                {/* Duration badge */}
                <View style={st.durationBadge}>
                  <FontAwesome name="clock-o" size={10} color="#fff" style={{ marginRight: 4 }} />
                  <Text style={st.durationText}>{video.duration}</Text>
                </View>
              </View>

              {/* Info */}
              <View style={st.cardInfo}>
                <View style={st.catPill}>
                  <FontAwesome
                    name={video.category === 'Cereals' ? 'pagelines' : 'leaf'}
                    size={11}
                    color="#16C65A"
                    style={{ marginRight: 5 }}
                  />
                  <Text style={st.catPillText}>{video.category}</Text>
                </View>
                <Text style={st.videoTitle}>{video.title}</Text>
                <Text style={st.videoDesc} numberOfLines={2}>{video.description}</Text>
              </View>
            </View>
          );
        })}

        {filtered.length === 0 && (
          <View style={st.empty}>
            <FontAwesome name="film" size={48} color="#D0D8D0" />
            <Text style={st.emptyTitle}>No videos in this category</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF' },
  header: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 6 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#1C1C1E' },
  headerSub: { fontSize: 13, color: '#A0ACA0', marginTop: 4 },

  scroll: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 30 },

  filterRow: { gap: 8, marginBottom: 14 },
  chip: { paddingHorizontal: 18, paddingVertical: 9, borderRadius: 20, backgroundColor: '#F0F4F0' },
  chipActive: { backgroundColor: '#16C65A' },
  chipText: { fontSize: 13, fontWeight: '700', color: '#6B7A6B' },
  chipTextActive: { color: '#fff' },

  countText: { fontSize: 13, color: '#A0ACA0', marginBottom: 14, fontWeight: '600' },

  card: {
    backgroundColor: '#fff',
    borderRadius: 18,
    marginBottom: 18,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
    overflow: 'hidden',
  },

  videoWrap: { position: 'relative', backgroundColor: '#0A0A0A' },
  video: { width: '100%', height: (SCREEN_W - 32) * 0.56 },

  durationBadge: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  durationText: { fontSize: 11, color: '#fff', fontWeight: '700' },

  cardInfo: { padding: 14 },
  catPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#E8F7EC',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    marginBottom: 8,
  },
  catPillText: { fontSize: 11, fontWeight: '700', color: '#16C65A' },
  videoTitle: { fontSize: 17, fontWeight: '800', color: '#1C1C1E', marginBottom: 4 },
  videoDesc: { fontSize: 13, lineHeight: 19, color: '#6B7A6B' },

  empty: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: '#A0ACA0', marginTop: 14 },
});
