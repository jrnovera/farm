import FontAwesome from '@expo/vector-icons/FontAwesome';
import React from 'react';
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

import { useColorScheme } from '@/components/useColorScheme';
import { Colors } from '@/constants/Colors';

type Thread = {
    id: string;
    name: string;
    snippet: string;
    time: string;
    unread: boolean;
    avatar: string;
    badgeColor: string;
    highlight?: boolean;
    verified?: boolean;
    icon?: React.ComponentProps<typeof FontAwesome>['name'];
};
const THREADS: Thread[] = [
    { id: '1', name: 'Amara Okoro', snippet: 'Is the organic fertilizer still ava...', time: '2m ago', unread: true, avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80', badgeColor: '#10C162', highlight: false },
    { id: '2', name: 'Kofi Mensah', snippet: 'Thanks! The maize harvest looks exc...', time: '1h ago', unread: false, avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=120&q=80', badgeColor: '#10C162', highlight: false, verified: true },
    { id: '3', name: 'Zainab Bello', snippet: 'Can you send the link to the irrigatio...', time: '4m ago', unread: true, avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80', badgeColor: '#10C162', highlight: false },
    { id: '4', name: 'Lagos Poultry Hub', snippet: 'David: New feed price list update...', time: '8h ago', unread: false, avatar: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=120&q=80', badgeColor: '#10C162', highlight: true, icon: 'users' },
    { id: '5', name: 'Emmanuel Tetteh', snippet: 'The tractor rental service is confirm...', time: 'Yesterday', unread: false, avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80', badgeColor: '#10C162', highlight: false },
    { id: '6', name: 'Mama Chidi', snippet: 'Bless you! My yam seedlings are spr...', time: 'Yesterday', unread: false, avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=120&q=80', badgeColor: '#10C162', highlight: false },
    { id: '7', name: 'Agri-Market Support', snippet: 'Your seller verification has been...', time: 'Tuesday', unread: false, avatar: '', badgeColor: '#10C162', highlight: false, icon: 'comments' },
];

export default function FarmerMessages() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];

    return (
        <View style={[s.container, { backgroundColor: '#ffffff' }]}> 
            <View style={s.headerRow}>
                <Text style={[s.pageTitle, { color: theme.text }]}>Messages</Text>
                <TouchableOpacity style={s.dotsBtn}>
                    <FontAwesome name="ellipsis-h" size={18} color={theme.text} />
                </TouchableOpacity>
            </View>

            <View style={[s.searchBar, { backgroundColor: '#F4F7FB', borderColor: theme.border }]}>
                <FontAwesome name="search" size={16} color={theme.tabIconDefault} />
                <TextInput
                    style={[s.searchInput, { color: theme.text }]}
                    placeholder="Search messages or sellers..."
                    placeholderTextColor={theme.tabIconDefault}
                />
            </View>

            <ScrollView contentContainerStyle={s.listContainer}>
                {THREADS.map((thread) => (
                    <View key={thread.id} style={s.threadItem}>
                        <View style={s.avatarWrap}>
                            {thread.avatar ? (
                                <Image source={{ uri: thread.avatar }} style={s.avatar} />
                            ) : (
                                <View style={[s.avatarFallback, { backgroundColor: '#E8F7EC' }]}>
                                    <FontAwesome name={thread.icon || 'user'} size={18} color={theme.primary} />
                                </View>
                            )}
                            <View style={[s.statusDot, { backgroundColor: thread.badgeColor }]} />
                        </View>
                        <View style={s.threadBody}>
                            <View style={s.threadTopRow}>
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <Text style={[s.threadNameText, { color: theme.text }]} numberOfLines={1}>{thread.name}</Text>
                                    {thread.verified && <FontAwesome name="check-circle" size={12} color="#0A6CFF" style={{ marginLeft: 6 }} />}
                                    {thread.highlight && <Text style={[s.highlightBadge, { color: '#10C162' }]}>Group</Text>}
                                </View>
                                <Text style={[s.timeText, { color: thread.unread ? '#10C162' : theme.tabIconDefault }]}>{thread.time}</Text>
                            </View>
                            <View style={s.snippetRow}>
                                <Text style={[s.snippetText, { color: thread.unread ? theme.text : theme.tabIconDefault }]} numberOfLines={1}>{thread.snippet}</Text>
                            </View>
                        </View>
                        {thread.unread && <View style={[s.unreadDot, { backgroundColor: '#10C162' }]} />}
                    </View>
                ))}
            </ScrollView>

        </View>
    );
}

const s = StyleSheet.create({
    container: { flex: 1, padding: 18 },
    headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
    pageTitle: { fontSize: 26, fontWeight: '800' },
    dotsBtn: { padding: 8 },

    searchBar: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 16, paddingHorizontal: 12, height: 48, marginBottom: 12 },
    searchInput: { flex: 1, marginLeft: 8, fontSize: 14 },

    listContainer: { paddingBottom: 120 },
    threadItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#EEF0F3' },
    avatarWrap: { width: 48, height: 48, borderRadius: 24, marginRight: 12 },
    avatar: { width: 48, height: 48, borderRadius: 24 },
    avatarFallback: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
    statusDot: { position: 'absolute', bottom: 0, right: -2, width: 10, height: 10, borderRadius: 5 },

    threadBody: { flex: 1 },
    threadTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
    threadNameText: { fontSize: 15, fontWeight: '800' },
    highlightBadge: { marginLeft: 8, fontSize: 11, fontWeight: '700' },
    timeText: { fontSize: 12 },
    snippetRow: { flexDirection: 'row' },
    snippetText: { fontSize: 13 },
    unreadDot: { width: 10, height: 10, borderRadius: 5, marginLeft: 8 },
});
