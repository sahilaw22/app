import { useState, useEffect, useRef } from "react";
import "@/App.css";
import axios from "axios";
import { Mic, MicOff, Send, Volume2, VolumeX, MessageSquare, Trash2, Plus, Loader2, Sparkles } from "lucide-react";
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
    <div className="flex h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900 text-white">
      {/* Sidebar */}
      <div
        className={`${
          isSidebarOpen ? "w-72" : "w-0"
        } bg-black/40 backdrop-blur-xl border-r border-purple-500/20 transition-all duration-300 overflow-hidden flex flex-col`}
      >
        <div className="p-4 border-b border-purple-500/20">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-6 h-6 text-purple-400" />
              <h2 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                JARVIS
              </h2>
            </div>
            <button
              onClick={startNewConversation}
              className="p-2 hover:bg-purple-500/20 rounded-lg transition-colors group"
              data-testid="new-conversation-btn"
              title="New chat"
            >
              <Plus className="w-5 h-5 text-purple-400 group-hover:text-purple-300" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
          {conversations.map((conv) => (
            <div
              key={conv.id}
              onClick={() => setCurrentConversationId(conv.id)}
              className={`p-3 rounded-xl cursor-pointer transition-all flex items-center justify-between group ${
                currentConversationId === conv.id
                  ? "bg-gradient-to-r from-purple-600/40 to-pink-600/40 border border-purple-500/30"
                  : "hover:bg-purple-500/10 border border-transparent"
              }`}
              data-testid={`conversation-${conv.id}`}
            >
              <div className="flex items-center space-x-3 flex-1 min-w-0">
                <MessageSquare className="w-4 h-4 flex-shrink-0 text-purple-400" />
                <span className="text-sm truncate text-gray-300">{conv.title}</span>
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

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 -left-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse-slow"></div>
          <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse-slow delay-1000"></div>
        </div>

        {/* Header */}
        <div className="relative z-10 bg-black/20 backdrop-blur-lg border-b border-purple-500/20 px-6 py-4">
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-purple-500/20 rounded-lg transition-colors"
              data-testid="toggle-sidebar-btn"
            >
              <MessageSquare className="w-5 h-5 text-purple-400" />
            </button>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setAutoSpeak(!autoSpeak)}
                className={`p-2 rounded-lg transition-all ${
                  autoSpeak 
                    ? 'bg-purple-600/30 text-purple-300 border border-purple-500/30' 
                    : 'bg-gray-800/50 text-gray-500 border border-gray-700/30'
                }`}
                title={autoSpeak ? "Voice on" : "Voice off"}
                data-testid="toggle-voice-btn"
              >
                {autoSpeak ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="relative z-10 flex-1 overflow-y-auto custom-scrollbar" data-testid="messages-container">
          <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
            {messages.length === 0 && (
              <div className="h-full flex items-center justify-center py-20">
                <div className="text-center space-y-8">
                  {/* Animated Logo */}
                  <div className="relative">
                    <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center animate-pulse-glow">
                      <Sparkles className="w-12 h-12 text-white" />
                    </div>
                    <div className="absolute inset-0 w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-purple-600 to-pink-600 blur-xl opacity-50 animate-pulse"></div>
                  </div>
                  
                  <div>
                    <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent mb-3">
                      Hello, I'm JARVIS
                    </h1>
                    <p className="text-gray-400 text-lg">
                      Your intelligent voice assistant. How can I help you today?
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto mt-12">
                    <button
                      onClick={() => setInputMessage("Open YouTube")}
                      className="group p-5 bg-gradient-to-br from-purple-600/20 to-pink-600/20 hover:from-purple-600/30 hover:to-pink-600/30 rounded-2xl text-left transition-all border border-purple-500/20 hover:border-purple-500/40"
                    >
                      <div className="font-semibold text-purple-300 group-hover:text-purple-200 flex items-center space-x-2">
                        <span>🎥</span>
                        <span>Open YouTube</span>
                      </div>
                      <div className="text-sm text-gray-400 mt-2">Launch YouTube in browser</div>
                    </button>
                    <button
                      onClick={() => setInputMessage("Search for best AI tools")}
                      className="group p-5 bg-gradient-to-br from-blue-600/20 to-purple-600/20 hover:from-blue-600/30 hover:to-purple-600/30 rounded-2xl text-left transition-all border border-blue-500/20 hover:border-blue-500/40"
                    >
                      <div className="font-semibold text-blue-300 group-hover:text-blue-200 flex items-center space-x-2">
                        <span>🔍</span>
                        <span>Web Search</span>
                      </div>
                      <div className="text-sm text-gray-400 mt-2">Search anything online</div>
                    </button>
                    <button
                      onClick={() => setInputMessage("Open VS Code")}
                      className="group p-5 bg-gradient-to-br from-green-600/20 to-blue-600/20 hover:from-green-600/30 hover:to-blue-600/30 rounded-2xl text-left transition-all border border-green-500/20 hover:border-green-500/40"
                    >
                      <div className="font-semibold text-green-300 group-hover:text-green-200 flex items-center space-x-2">
                        <span>💻</span>
                        <span>Open VS Code</span>
                      </div>
                      <div className="text-sm text-gray-400 mt-2">Launch code editor</div>
                    </button>
                    <button
                      onClick={() => setInputMessage("What can you help me with?")}
                      className="group p-5 bg-gradient-to-br from-pink-600/20 to-purple-600/20 hover:from-pink-600/30 hover:to-purple-600/30 rounded-2xl text-left transition-all border border-pink-500/20 hover:border-pink-500/40"
                    >
                      <div className="font-semibold text-pink-300 group-hover:text-pink-200 flex items-center space-x-2">
                        <span>💬</span>
                        <span>Ask Anything</span>
                      </div>
                      <div className="text-sm text-gray-400 mt-2">General questions & chat</div>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-fade-in`}
                data-testid={`message-${msg.role}`}
              >
                {msg.role === "assistant" && (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center mr-3 flex-shrink-0 mt-1">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] rounded-2xl px-5 py-4 ${
                    msg.role === "user"
                      ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/20"
                      : "bg-gray-800/50 backdrop-blur-sm text-gray-100 border border-purple-500/20"
                  }`}
                >
                  <div className="whitespace-pre-wrap leading-relaxed">{msg.content}</div>
                  {msg.command_executed && (
                    <div className="mt-3 text-xs text-purple-300 flex items-center space-x-2 bg-purple-500/20 px-3 py-1.5 rounded-full w-fit">
                      <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-pulse"></span>
                      <span>Command executed</span>
                    </div>
                  )}
                </div>
                {msg.role === "user" && (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center ml-3 flex-shrink-0 mt-1 font-semibold">
                    You
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start animate-fade-in" data-testid="loading-indicator">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center mr-3 flex-shrink-0">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div className="flex items-center space-x-3 text-gray-400 bg-gray-800/50 backdrop-blur-sm border border-purple-500/20 px-5 py-3 rounded-2xl">
                  <Loader2 className="w-5 h-5 animate-spin text-purple-400" />
                  <span>Thinking...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Speaking Animation Orb */}
        {isSpeaking && (
          <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-50">
            <div className="relative">
              {/* Outer rings */}
              <div className="absolute inset-0 w-32 h-32 -m-16">
                <div className="absolute inset-0 rounded-full bg-purple-500/20 animate-ping"></div>
                <div className="absolute inset-0 rounded-full bg-pink-500/20 animate-ping delay-75"></div>
                <div className="absolute inset-0 rounded-full bg-blue-500/20 animate-ping delay-150"></div>
              </div>
              
              {/* Main orb */}
              <div className="relative w-32 h-32 rounded-full bg-gradient-to-br from-purple-600 via-pink-600 to-purple-600 animate-pulse-glow shadow-2xl shadow-purple-500/50">
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 blur-xl opacity-50 animate-pulse"></div>
                
                {/* Sound waves */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex space-x-1">
                    <div className="w-1 bg-white rounded-full animate-sound-wave" style={{height: '20px'}}></div>
                    <div className="w-1 bg-white rounded-full animate-sound-wave delay-75" style={{height: '30px'}}></div>
                    <div className="w-1 bg-white rounded-full animate-sound-wave delay-150" style={{height: '25px'}}></div>
                    <div className="w-1 bg-white rounded-full animate-sound-wave delay-100" style={{height: '35px'}}></div>
                    <div className="w-1 bg-white rounded-full animate-sound-wave" style={{height: '20px'}}></div>
                  </div>
                </div>
              </div>
              
              {/* Speaking text */}
              <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
                <div className="bg-black/60 backdrop-blur-lg px-4 py-2 rounded-full border border-purple-500/30">
                  <span className="text-purple-300 text-sm font-medium flex items-center space-x-2">
                    <span className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></span>
                    <span>JARVIS is speaking...</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Input Area */}
        <div className="relative z-10 bg-black/20 backdrop-blur-lg border-t border-purple-500/20 px-6 py-5">
          <div className="max-w-4xl mx-auto">
            <div className="relative flex items-end space-x-3 bg-gray-900/50 backdrop-blur-sm border border-purple-500/20 rounded-2xl px-5 py-3 focus-within:border-purple-500/40 transition-all">
              <textarea
                ref={textareaRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={listening ? "🎤 Listening..." : "Message JARVIS..."}
                className="flex-1 bg-transparent border-none outline-none resize-none max-h-32 py-2 text-white placeholder-gray-500"
                rows="1"
                disabled={isLoading}
                data-testid="message-input"
              />
              
              <div className="flex items-center space-x-2">
                {browserSupportsSpeechRecognition && (
                  <button
                    onClick={toggleListening}
                    className={`p-3 rounded-xl transition-all ${
                      listening
                        ? "bg-gradient-to-r from-red-600 to-pink-600 text-white shadow-lg shadow-red-500/30 animate-pulse"
                        : "bg-purple-600/20 hover:bg-purple-600/30 text-purple-400 border border-purple-500/20"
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
                  className="p-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-purple-500/30"
                  data-testid="send-button"
                  title="Send message"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            {listening && (
              <div className="text-center text-sm text-purple-400 mt-3 flex items-center justify-center space-x-2">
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