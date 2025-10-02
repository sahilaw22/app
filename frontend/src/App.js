import { useState, useEffect, useRef } from "react";
import "@/App.css";
import axios from "axios";
import { Mic, Send, Trash2, MessageSquare, Plus } from "lucide-react";
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [conversations, setConversations] = useState([]);
  const [currentConversationId, setCurrentConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const messagesEndRef = useRef(null);

  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition
  } = useSpeechRecognition();

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Load conversations on mount
  useEffect(() => {
    loadConversations();
  }, []);

  // Load messages when conversation changes
  useEffect(() => {
    if (currentConversationId) {
      loadMessages(currentConversationId);
    }
  }, [currentConversationId]);

  // Update input when transcript changes
  useEffect(() => {
    if (transcript) {
      setInputMessage(transcript);
    }
  }, [transcript]);

  const loadConversations = async () => {
    try {
      const response = await axios.get(`${API}/conversations`);
      setConversations(response.data);
    } catch (error) {
      console.error("Error loading conversations:", error);
    }
  };

  const loadMessages = async (conversationId) => {
    try {
      const response = await axios.get(`${API}/conversations/${conversationId}/messages`);
      setMessages(response.data);
    } catch (error) {
      console.error("Error loading messages:", error);
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    setIsLoading(true);
    const messageText = inputMessage;
    setInputMessage("");
    resetTranscript();

    try {
      const response = await axios.post(`${API}/chat`, {
        message: messageText,
        conversation_id: currentConversationId
      });

      const { conversation_id, user_message, assistant_message } = response.data;

      // If new conversation, add it to list
      if (!currentConversationId) {
        setCurrentConversationId(conversation_id);
        await loadConversations();
      }

      // Add messages to display
      setMessages(prev => [...prev, user_message, assistant_message]);
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const startNewConversation = () => {
    setCurrentConversationId(null);
    setMessages([]);
    setInputMessage("");
  };

  const deleteConversation = async (conversationId, e) => {
    e.stopPropagation();
    try {
      await axios.delete(`${API}/conversations/${conversationId}`);
      if (currentConversationId === conversationId) {
        startNewConversation();
      }
      await loadConversations();
    } catch (error) {
      console.error("Error deleting conversation:", error);
    }
  };

  const toggleListening = () => {
    if (listening) {
      SpeechRecognition.stopListening();
    } else {
      resetTranscript();
      SpeechRecognition.startListening({ continuous: false });
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Sidebar */}
      <div
        className={`${
          isSidebarOpen ? "w-64" : "w-0"
        } bg-slate-800/50 backdrop-blur-lg border-r border-purple-500/20 transition-all duration-300 overflow-hidden`}
      >
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-purple-400">J.A.R.V.I.S</h2>
            <button
              onClick={startNewConversation}
              className="p-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
              data-testid="new-conversation-btn"
            >
              <Plus className="w-4 h-4 text-white" />
            </button>
          </div>

          <div className="space-y-2 max-h-[calc(100vh-8rem)] overflow-y-auto">
            {conversations.map((conv) => (
              <div
                key={conv.id}
                onClick={() => setCurrentConversationId(conv.id)}
                className={`p-3 rounded-lg cursor-pointer transition-all flex items-center justify-between group ${
                  currentConversationId === conv.id
                    ? "bg-purple-600 text-white"
                    : "bg-slate-700/50 text-gray-300 hover:bg-slate-700"
                }`}
                data-testid={`conversation-${conv.id}`}
              >
                <div className="flex items-center space-x-2 flex-1 min-w-0">
                  <MessageSquare className="w-4 h-4 flex-shrink-0" />
                  <span className="text-sm truncate">{conv.title}</span>
                </div>
                <button
                  onClick={(e) => deleteConversation(conv.id, e)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                  data-testid={`delete-conversation-${conv.id}`}
                >
                  <Trash2 className="w-4 h-4 text-red-400 hover:text-red-300" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-slate-800/50 backdrop-blur-lg border-b border-purple-500/20 p-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
              data-testid="toggle-sidebar-btn"
            >
              <MessageSquare className="w-6 h-6 text-purple-400" />
            </button>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-600 bg-clip-text text-transparent">
              JARVIS AI Assistant
            </h1>
            <div className="w-10" />
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4" data-testid="messages-container">
          {messages.length === 0 && (
            <div className="h-full flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="text-6xl">🤖</div>
                <h2 className="text-3xl font-bold text-purple-400">
                  Hello, I'm JARVIS
                </h2>
                <p className="text-gray-400">
                  How may I assist you today?
                </p>
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              data-testid={`message-${msg.role}`}
            >
              <div
                className={`max-w-[70%] p-4 rounded-2xl ${
                  msg.role === "user"
                    ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white"
                    : "bg-slate-800/50 backdrop-blur-lg text-gray-100 border border-purple-500/20"
                }`}
              >
                <div className="text-sm mb-1 opacity-70">
                  {msg.role === "user" ? "You" : "JARVIS"}
                </div>
                <div className="whitespace-pre-wrap">{msg.content}</div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start" data-testid="loading-indicator">
              <div className="max-w-[70%] p-4 rounded-2xl bg-slate-800/50 backdrop-blur-lg border border-purple-500/20">
                <div className="flex space-x-2">
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce delay-100" />
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce delay-200" />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="bg-slate-800/50 backdrop-blur-lg border-t border-purple-500/20 p-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-end space-x-2">
              <div className="flex-1 relative">
                <textarea
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type your message or use voice..."
                  className="w-full p-4 pr-12 bg-slate-700/50 border border-purple-500/20 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:border-purple-500 resize-none"
                  rows="1"
                  disabled={isLoading}
                  data-testid="message-input"
                />
                {listening && (
                  <div className="absolute right-4 top-4">
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                  </div>
                )}
              </div>

              {browserSupportsSpeechRecognition && (
                <button
                  onClick={toggleListening}
                  className={`p-4 rounded-2xl transition-all ${
                    listening
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-slate-700 hover:bg-slate-600"
                  }`}
                  data-testid="voice-button"
                >
                  <Mic className={`w-6 h-6 ${listening ? "text-white" : "text-purple-400"}`} />
                </button>
              )}

              <button
                onClick={sendMessage}
                disabled={!inputMessage.trim() || isLoading}
                className="p-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-2xl transition-all"
                data-testid="send-button"
              >
                <Send className="w-6 h-6 text-white" />
              </button>
            </div>

            {!browserSupportsSpeechRecognition && (
              <p className="text-xs text-gray-500 mt-2 text-center">
                Voice recognition not supported in this browser
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;