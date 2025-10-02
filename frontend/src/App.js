import { useState, useEffect, useRef } from "react";
import "@/App.css";
import axios from "axios";
import { Mic, MicOff, Send, Volume2, VolumeX, MessageSquare, Trash2, Plus, Loader2 } from "lucide-react";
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
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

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

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [inputMessage]);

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

  const speak = (text) => {
    if (!autoSpeak) return;
    
    // Stop any ongoing speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    
    // Get available voices and prefer female voice if available
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(voice => 
      voice.name.includes('Female') || voice.name.includes('Samantha') || voice.name.includes('Google UK English Female')
    );
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }
    
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    setIsLoading(true);
    const messageText = inputMessage;
    setInputMessage("");
    resetTranscript();

    // Stop any ongoing speech
    stopSpeaking();

    try {
      const response = await axios.post(`${API}/chat`, {
        message: messageText,
        conversation_id: currentConversationId,
        enable_commands: true
      });

      const { conversation_id, user_message, assistant_message, command_executed, command_details } = response.data;

      // If new conversation, add it to list
      if (!currentConversationId) {
        setCurrentConversationId(conversation_id);
        await loadConversations();
      }

      // Add messages to display
      setMessages(prev => [...prev, user_message, assistant_message]);

      // Speak the response
      if (autoSpeak) {
        speak(assistant_message.content);
      }

      // Log command execution
      if (command_executed) {
        console.log("Command executed:", command_details);
      }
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
    stopSpeaking();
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
      stopSpeaking();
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
    <div className="flex h-screen bg-white dark:bg-gray-50">
      {/* Sidebar */}
      <div
        className={`${
          isSidebarOpen ? "w-64" : "w-0"
        } bg-gray-900 border-r border-gray-200 transition-all duration-300 overflow-hidden flex flex-col`}
      >
        <div className="p-4 border-b border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">JARVIS</h2>
            <button
              onClick={startNewConversation}
              className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
              data-testid="new-conversation-btn"
              title="New chat"
            >
              <Plus className="w-5 h-5 text-gray-400" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {conversations.map((conv) => (
            <div
              key={conv.id}
              onClick={() => setCurrentConversationId(conv.id)}
              className={`p-3 rounded-lg cursor-pointer transition-all flex items-center justify-between group ${
                currentConversationId === conv.id
                  ? "bg-gray-800 text-white"
                  : "text-gray-400 hover:bg-gray-800"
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
                <Trash2 className="w-4 h-4 hover:text-red-400" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-white">
        {/* Header */}
        <div className="border-b border-gray-200 bg-white px-4 py-3">
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              data-testid="toggle-sidebar-btn"
            >
              <MessageSquare className="w-5 h-5 text-gray-600" />
            </button>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setAutoSpeak(!autoSpeak)}
                className={`p-2 rounded-lg transition-colors ${
                  autoSpeak ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-600'
                }`}
                title={autoSpeak ? "Voice on" : "Voice off"}
                data-testid="toggle-voice-btn"
              >
                {autoSpeak ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              </button>
              
              {isSpeaking && (
                <button
                  onClick={stopSpeaking}
                  className="px-3 py-1 bg-red-50 text-red-600 rounded-full text-sm flex items-center space-x-1"
                >
                  <span className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></span>
                  <span>Speaking...</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto" data-testid="messages-container">
          <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
            {messages.length === 0 && (
              <div className="h-full flex items-center justify-center py-20">
                <div className="text-center space-y-6">
                  <div className="text-6xl">🤖</div>
                  <div>
                    <h1 className="text-4xl font-semibold text-gray-900 mb-2">
                      Hello, I'm JARVIS
                    </h1>
                    <p className="text-gray-600 text-lg">
                      Your intelligent assistant. How can I help you today?
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl mx-auto mt-8">
                    <button
                      onClick={() => setInputMessage("Open YouTube")}
                      className="p-4 bg-gray-50 hover:bg-gray-100 rounded-xl text-left transition-colors border border-gray-200"
                    >
                      <div className="font-medium text-gray-900">Open YouTube</div>
                      <div className="text-sm text-gray-600 mt-1">Launch YouTube in browser</div>
                    </button>
                    <button
                      onClick={() => setInputMessage("Search for best AI tools")}
                      className="p-4 bg-gray-50 hover:bg-gray-100 rounded-xl text-left transition-colors border border-gray-200"
                    >
                      <div className="font-medium text-gray-900">Web Search</div>
                      <div className="text-sm text-gray-600 mt-1">Search anything online</div>
                    </button>
                    <button
                      onClick={() => setInputMessage("Open VS Code")}
                      className="p-4 bg-gray-50 hover:bg-gray-100 rounded-xl text-left transition-colors border border-gray-200"
                    >
                      <div className="font-medium text-gray-900">Open VS Code</div>
                      <div className="text-sm text-gray-600 mt-1">Launch code editor</div>
                    </button>
                    <button
                      onClick={() => setInputMessage("What's the weather today?")}
                      className="p-4 bg-gray-50 hover:bg-gray-100 rounded-xl text-left transition-colors border border-gray-200"
                    >
                      <div className="font-medium text-gray-900">Ask Anything</div>
                      <div className="text-sm text-gray-600 mt-1">General questions & chat</div>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                data-testid={`message-${msg.role}`}
              >
                {msg.role === "assistant" && (
                  <div className="w-8 h-8 rounded-full bg-gray-900 flex items-center justify-center mr-3 flex-shrink-0 mt-1">
                    <span className="text-white text-sm font-semibold">J</span>
                  </div>
                )}
                <div
                  className={`max-w-[85%] ${
                    msg.role === "user"
                      ? "bg-gray-900 text-white rounded-3xl px-5 py-3"
                      : "text-gray-900"
                  }`}
                >
                  <div className="whitespace-pre-wrap leading-relaxed">{msg.content}</div>
                  {msg.command_executed && (
                    <div className="mt-2 text-xs opacity-70 flex items-center space-x-1">
                      <span>✓</span>
                      <span>Command executed</span>
                    </div>
                  )}
                </div>
                {msg.role === "user" && (
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center ml-3 flex-shrink-0 mt-1">
                    <span className="text-white text-sm font-semibold">Y</span>
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start" data-testid="loading-indicator">
                <div className="w-8 h-8 rounded-full bg-gray-900 flex items-center justify-center mr-3 flex-shrink-0">
                  <span className="text-white text-sm font-semibold">J</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-600">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Thinking...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="border-t border-gray-200 bg-white px-4 py-4">
          <div className="max-w-3xl mx-auto">
            <div className="relative flex items-end space-x-2 bg-gray-100 rounded-3xl px-4 py-2">
              <textarea
                ref={textareaRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={listening ? "Listening..." : "Message JARVIS..."}
                className="flex-1 bg-transparent border-none outline-none resize-none max-h-32 py-2 text-gray-900 placeholder-gray-500"
                rows="1"
                disabled={isLoading}
                data-testid="message-input"
              />
              
              <div className="flex items-center space-x-1">
                {browserSupportsSpeechRecognition && (
                  <button
                    onClick={toggleListening}
                    className={`p-2 rounded-full transition-all ${
                      listening
                        ? "bg-red-500 text-white"
                        : "hover:bg-gray-200 text-gray-600"
                    }`}
                    data-testid="voice-button"
                    title={listening ? "Stop listening" : "Start voice input"}
                  >
                    {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  </button>
                )}

                <button
                  onClick={sendMessage}
                  disabled={!inputMessage.trim() || isLoading}
                  className="p-2 rounded-full bg-gray-900 text-white hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  data-testid="send-button"
                  title="Send message"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            {listening && (
              <div className="text-center text-sm text-gray-600 mt-2 flex items-center justify-center space-x-2">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                <span>Listening... Speak now</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;