import { auth, db } from '@/lib/firebase';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { onAuthStateChanged } from 'firebase/auth';
import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import React, { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Message = {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: any;
};

function getChatId(a: string, b: string) {
  return [a, b].sort().join('_');
}

export default function ChatScreen() {
  const { id, name } = useLocalSearchParams<{ id: string; name: string }>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [currentUid, setCurrentUid] = useState<string | null>(null);
  const [currentName, setCurrentName] = useState('Me');
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      if (u) {
        setCurrentUid(u.uid);
        setCurrentName(u.displayName || u.email || 'Me');
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!currentUid || !id) return;
    const chatId = getChatId(currentUid, id);
    const q = query(
      collection(db, 'chats', chatId, 'messages'),
      orderBy('createdAt', 'asc')
    );
    const unsub = onSnapshot(q, (snap) => {
      const items: Message[] = snap.docs.map((d) => ({
        ...(d.data() as Omit<Message, 'id'>),
        id: d.id,
      }));
      setMessages(items);
    });
    return unsub;
  }, [currentUid, id]);

  const sendMessage = async () => {
    if (!text.trim() || !currentUid || !id) return;
    const chatId = getChatId(currentUid, id);
    await addDoc(collection(db, 'chats', chatId, 'messages'), {
      senderId: currentUid,
      senderName: currentName,
      text: text.trim(),
      createdAt: serverTimestamp(),
    });
    setText('');
  };

  const otherName = name ? decodeURIComponent(name) : 'User';
  const initials = otherName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={st.safe}>
        {/* Header */}
        <View style={st.header}>
          <TouchableOpacity onPress={() => router.back()} style={st.backBtn}>
            <FontAwesome name="arrow-left" size={18} color="#1C1C1E" />
          </TouchableOpacity>
          <View style={st.headerAvatar}>
            <Text style={st.headerAvatarText}>{initials}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={st.headerName}>{otherName}</Text>
            <Text style={st.headerStatus}>Online</Text>
          </View>
        </View>

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={0}
        >
          {/* Messages */}
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(m) => m.id}
            contentContainerStyle={st.messageList}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
            ListEmptyComponent={
              <View style={st.emptyWrap}>
                <FontAwesome name="comments-o" size={48} color="#D0D8D0" />
                <Text style={st.emptyText}>No messages yet</Text>
                <Text style={st.emptySubtext}>Say hello to {otherName.split(' ')[0]}!</Text>
              </View>
            }
            renderItem={({ item }) => {
              const isMe = item.senderId === currentUid;
              return (
                <View style={[st.bubble, isMe ? st.bubbleMe : st.bubbleOther]}>
                  <Text style={[st.bubbleText, isMe ? st.bubbleTextMe : st.bubbleTextOther]}>
                    {item.text}
                  </Text>
                  <Text style={[st.bubbleTime, isMe && { color: 'rgba(255,255,255,0.6)' }]}>
                    {item.createdAt?.toDate
                      ? item.createdAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      : '...'}
                  </Text>
                </View>
              );
            }}
          />

          {/* Input */}
          <View style={st.inputRow}>
            <TextInput
              style={st.input}
              placeholder="Type a message..."
              placeholderTextColor="#A0ACA0"
              value={text}
              onChangeText={setText}
              multiline
            />
            <TouchableOpacity style={st.sendBtn} onPress={sendMessage}>
              <FontAwesome name="send" size={16} color="#fff" />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </>
  );
}

const st = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F9FBF9' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F2F0',
  },
  backBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#F5F7F5', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  headerAvatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#E8F7EC', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  headerAvatarText: { fontSize: 14, fontWeight: '800', color: '#16C65A' },
  headerName: { fontSize: 16, fontWeight: '800', color: '#1C1C1E' },
  headerStatus: { fontSize: 11, color: '#16C65A', fontWeight: '600' },

  messageList: { padding: 16, paddingBottom: 8, flexGrow: 1 },

  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 80 },
  emptyText: { fontSize: 16, fontWeight: '700', color: '#A0ACA0', marginTop: 14 },
  emptySubtext: { fontSize: 13, color: '#C0C8C0', marginTop: 4 },

  bubble: { maxWidth: '78%', padding: 12, borderRadius: 18, marginBottom: 8 },
  bubbleMe: { alignSelf: 'flex-end', backgroundColor: '#16C65A', borderBottomRightRadius: 4 },
  bubbleOther: { alignSelf: 'flex-start', backgroundColor: '#fff', borderBottomLeftRadius: 4, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1 },
  bubbleText: { fontSize: 14, lineHeight: 20 },
  bubbleTextMe: { color: '#fff' },
  bubbleTextOther: { color: '#1C1C1E' },
  bubbleTime: { fontSize: 10, color: '#A0ACA0', marginTop: 4, alignSelf: 'flex-end' },

  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#F0F2F0',
  },
  input: {
    flex: 1,
    backgroundColor: '#F5F7F5',
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1C1C1E',
    maxHeight: 100,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#16C65A',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
});
