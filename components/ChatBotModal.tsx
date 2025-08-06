// components/ChatbotModal.js
import React, { useState, useRef, useEffect } from 'react';
import { View, Modal, TextInput, Text, TouchableOpacity, StyleSheet, FlatList, KeyboardAvoidingView, Platform, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function ChatbotModal() {
  const [visible, setVisible] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{ id: string; text: string; sender: 'user' | 'bot' }[]>([{ id: '1', text: 'Hello, how can I help you?', sender: 'bot' }]);
  const [loading, setLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const typingAnim = useRef(new Animated.Value(0)).current;

  const toggleChat = () => setVisible(!visible);

  // Animation for typing indicator
  useEffect(() => {
    if (isTyping) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(typingAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(typingAnim, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      typingAnim.setValue(0);
    }
  }, [isTyping]);

  const systemPrompt = `You are HerDrive Assistant, a helpful AI for the HerDrive ride-hailing app exclusively for women at Sir Syed University. Your purpose is to:
  - Help students and staff with ride bookings
  - Provide safety information
  - Answer questions about the app's features
  - Offer support for any issues
  - Maintain a friendly, professional tone
  - Only provide information relevant to the HerDrive service
  - To book a ride, Signup and wait for admin approval. After approval, you can book rides through the app.
  - For approval, you must provide your CNIC, phone number, and image to verify your identity.

  Remember:
  - You cannot book rides directly (users must use the app)
  - Always prioritize women's safety
  - Keep responses concise and helpful`;

  const sendMessage = async () => {
    if (input.trim() === '' || loading) return;
    
    const userMessage = { id: Date.now().toString(), text: input, sender: 'user' as const };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    setIsTyping(true);

    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer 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`,
          "X-Title": "HerDrive App",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          "model": "meta-llama/llama-3.3-70b-instruct:free",
          "messages": [
            { "role": "system", "content": systemPrompt },
            { "role": "user", "content": input }
          ]
        })
      });

      const data = await response.json();
      console.log("API Response:", data);
      const botMessage = { 
        id: Date.now().toString(), 
        text: data.choices[0]?.message?.content || "Sorry, I couldn't process that request.", 
        sender: 'bot' as const 
      };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      const errorMessage = { 
        id: Date.now().toString(), 
        text: "I'm having trouble connecting. Please try again later.", 
        sender: 'bot' as const 
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
      setIsTyping(false);
    }
  };

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const TypingIndicator = () => {
    const dotStyle = {
      opacity: typingAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.5, 1],
      }),
      transform: [{
        translateY: typingAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [0, -5],
        }),
      }],
    };

    return (
      <View style={styles.typingContainer}>
        <Animated.View style={[styles.typingDot, dotStyle, { backgroundColor: '#fa1291' }]} />
        <Animated.View style={[styles.typingDot, dotStyle, { 
          backgroundColor: '#fa1291',
          animationDelay: '0.2s'
        }]} />
        <Animated.View style={[styles.typingDot, dotStyle, { 
          backgroundColor: '#fa1291',
          animationDelay: '0.4s'
        }]} />
      </View>
    );
  };

  return (
    <>
      <Modal visible={visible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.keyboardAvoidView}
          >
            <View style={styles.chatBox}>
              <View style={styles.header}>
                <Text style={styles.headerText}>HerDrive Assistant</Text>
                <TouchableOpacity onPress={toggleChat} style={styles.closeButton}>
                  <Ionicons name="close" size={24} color="#fff" />
                </TouchableOpacity>
              </View>
              
              <FlatList
                ref={flatListRef}
                data={messages}
                keyExtractor={item => item.id}
                renderItem={({ item }) => (
                  <View style={[
                    styles.messageBubble, 
                    item.sender === 'user' ? styles.userBubble : styles.botBubble
                  ]}>
                    <Text style={item.sender === 'user' ? styles.userText : styles.botText}>
                      {item.text}
                    </Text>
                  </View>
                )}
                contentContainerStyle={styles.messagesContainer}
                ListFooterComponent={
                  isTyping ? (
                    <View style={[styles.messageBubble, styles.botBubble]}>
                      <TypingIndicator />
                    </View>
                  ) : null
                }
              />
              
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="Ask about HerDrive..."
                  value={input}
                  onChangeText={setInput}
                  onSubmitEditing={sendMessage}
                  placeholderTextColor="#999"
                  editable={!loading}
                />
                <TouchableOpacity 
                  style={[styles.sendButton, loading && styles.disabledButton]} 
                  onPress={sendMessage}
                  disabled={loading}
                >
                  <Ionicons 
                    name={loading ? "ellipsis-horizontal" : "send"} 
                    size={20} 
                    color="#fff" 
                  />
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      <TouchableOpacity style={styles.floatingButton} onPress={toggleChat}>
        <Ionicons name="chatbubble-ellipses" size={24} color="#fff" />
        {isTyping && <View style={styles.pulsingDot} />}
      </TouchableOpacity>
    </>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: '#00000080',
    justifyContent: 'flex-end',
  },
  keyboardAvoidView: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  chatBox: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    paddingBottom: 10,
  },
  header: {
    backgroundColor: '#fa1291',
    padding: 15,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 4,
  },
  messagesContainer: {
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 15,
    marginVertical: 5,
  },
  botBubble: {
    backgroundColor: '#f0f0f0',
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 5,
  },
  userBubble: {
    backgroundColor: '#fa1291',
    alignSelf: 'flex-end',
    borderBottomRightRadius: 5,
  },
  botText: {
    color: '#333',
    fontSize: 15,
  },
  userText: {
    color: '#fff',
    fontSize: 15,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingTop: 10,
  },
  input: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 25,
    fontSize: 15,
    color: '#333',
  },
  sendButton: {
    backgroundColor: '#fa1291',
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  disabledButton: {
    backgroundColor: '#c0c0c0',
  },
  floatingButton: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    backgroundColor: '#fa1291',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  typingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 2,
  },
  pulsingDot: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#fa1291',
  },
});