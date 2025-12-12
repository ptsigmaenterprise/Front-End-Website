import React, { useState, useRef, useEffect, isValidElement } from "react";
import { MessageSquare, Send, X, Minimize2, RefreshCw, Bot, User } from "lucide-react";
import axios from "axios";
import { adaptTicketData } from "../../utils/ticketAdapter.js";

// API Configuration
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

// Helper function to fetch ticket status from real API
const checkTicketStatus = async (ticketCode) => {
  try {
    // Endpoint pencarian tiket publik
    const response = await axios.get(`${API_BASE_URL}/tickets/search/${encodeURIComponent(ticketCode)}`);
    
    if (response.data && response.data.ticketData) {
       const rawData = response.data.ticketData;
       // Gabungkan reporter_name yang ada di root object ke dalam object ticketData agar mudah diakses
       return {
         ...rawData,
         reporter_name_from_root: response.data.reporter_name
       };
    }
    return null;
  } catch (error) {
    console.error("Error fetching ticket:", error);
    return null;
  }
};

export default function SmartBotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [inputMode, setInputMode] = useState("none"); // 'none' | 'text'
  const [inputValue, setInputValue] = useState("");
  // State untuk memaksa re-render saat class dark mode berubah di <html>
  const [isDarkMode, setIsDarkMode] = useState(document.documentElement.classList.contains('dark'));
  const messagesEndRef = useRef(null);

  // Observer untuk mendeteksi perubahan dark mode secara global
  useEffect(() => {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
          setIsDarkMode(document.documentElement.classList.contains('dark'));
        }
      });
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => observer.disconnect();
  }, []);

  // Definisi Alur Percakapan (Flow)
  const botFlow = {
    START: {
      text: "Halo! 👋 Saya SediaBot, asisten virtual layanan IT. Ada yang bisa saya bantu?",
      options: [
        { label: "🔍 Cek Status Tiket", action: "GOTO_CEK_TIKET" },
        { label: "📡 Masalah WiFi/Internet", action: "GOTO_WIFI" },
        { label: "📞 Kontak Admin", action: "GOTO_KONTAK" },
      ],
    },
    GOTO_WIFI: {
      text: "Jika internet lambat: \n1. Coba disconnect & reconnect WiFi.\n2. Pastikan tidak membuka streaming berat.\n3. Jika mati total, silakan buat tiket Insiden.",
      options: [
        { label: "📝 Cara Buat Tiket", action: "GOTO_CARA_TIKET" },
        { label: "⬅️ Kembali ke Menu", action: "GOTO_START" },
      ],
    },
    GOTO_KONTAK: {
      text: "Anda bisa menghubungi Service Desk Diskominfo di:\n☎️ Ekstensi: 1234\n📧 Email: helpdesk@kota.go.id\n⏰ Jam Kerja: 08.00 - 16.00 WIB",
      options: [{ label: "⬅️ Kembali ke Menu", action: "GOTO_START" }],
    },
    GOTO_CARA_TIKET: {
      text: "Login ke aplikasi ini -> Klik Menu 'Buat Tiket' -> Pilih Kategori -> Isi Form -> Submit. Teknisi akan segera merespons.",
      options: [{ label: "⬅️ Kembali ke Menu", action: "GOTO_START" }],
    },
    GOTO_CEK_TIKET: {
      text: "Silakan masukkan Nomor Tiket Anda (Contoh: INCR89X8F).",
      inputType: "text", // Mengaktifkan input field
      nextAction: "HANDLE_CHECK_TICKET",
    },
  };

  // Inisialisasi Pesan Awal
  useEffect(() => {
    if (messages.length === 0) {
      resetChat();
    }
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, isOpen]);

  const resetChat = () => {
    setMessages([
      {
        id: 1,
        sender: "bot",
        text: botFlow.START.text,
        options: botFlow.START.options,
        timestamp: new Date(),
      },
    ]);
    setInputMode("none");
  };

  const addMessage = (sender, text, options = null) => {
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), sender, text, options, timestamp: new Date() },
    ]);
  };

  const handleOptionClick = async (action, label) => {
    // 1. User klik opsi -> Tampilkan sebagai chat user
    addMessage("user", label);
    
    // 2. Bot mikir sebentar
    setIsTyping(true);
    setInputMode("none");

    setTimeout(() => {
      setIsTyping(false);
      const nextStep = botFlow[action];
      
      if (nextStep) {
        addMessage("bot", nextStep.text, nextStep.options);
        if (nextStep.inputType === "text") {
          setInputMode("text");
        }
      } else if (action === "GOTO_START") {
        // Reset ke menu awal tapi tetap simpan history chat sebelumnya
        addMessage("bot", botFlow.START.text, botFlow.START.options);
      }
    }, 600);
  };

  const handleInputSubmit = async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userText = inputValue;
    setInputValue("");
    addMessage("user", userText);
    setInputMode("none");
    setIsTyping(true);

    // Logika Khusus: Cek Tiket via API
    try {
      const ticket = await checkTicketStatus(userText);
      setIsTyping(false);
      
      if (ticket) {
        // Mapping Data sesuai JSON User
        const status = ticket.status_ticket || "Unknown";
        const statusEmoji = status.toLowerCase().includes('selesai') ? '✅' : '⚙️';
        const pelapor = ticket.reporter_name_from_root || '-';
        const date = ticket.date ? new Date(ticket.date).toLocaleDateString('id-ID') : '-';
        
        // Buat Tampilan JSX yang Rapi (Support Dark Mode)
        const TicketInfo = (
          <div className="space-y-2 text-sm">
            <div className="font-bold text-indigo-700 dark:text-indigo-400 border-b border-indigo-100 dark:border-indigo-900 pb-1 mb-2">
              {statusEmoji} Status: {status.toUpperCase()}
            </div>
            <div className="grid grid-cols-[70px_1fr] gap-1">
              <span className="text-gray-500 dark:text-gray-400">Kode:</span>
              <span className="font-medium select-all text-gray-800 dark:text-gray-200">{ticket.code}</span>
              
              <span className="text-gray-500 dark:text-gray-400">Tanggal:</span>
              <span className="text-gray-800 dark:text-gray-200">{date}</span>
              
              <span className="text-gray-500 dark:text-gray-400">Pelapor:</span>
              <span className="text-gray-800 dark:text-gray-200">{pelapor}</span>
            </div>
            
            <div className="mt-3 pt-2 border-t border-gray-100 dark:border-gray-700">
               <div className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">Judul Masalah:</div>
               <div className="font-medium text-gray-800 dark:text-gray-200">{ticket.title}</div>
            </div>
          </div>
        );

        addMessage("bot", TicketInfo);
      } else {
        addMessage("bot", `❌ Tiket dengan kode "${userText}" tidak ditemukan. \n\nPastikan kode tiket benar.`);
      }

      // Tawarkan menu lagi setelah cek
      setTimeout(() => {
        addMessage("bot", "Ada lagi yang ingin dicek?", [
          { label: "🔍 Cek Tiket Lain", action: "GOTO_CEK_TIKET" },
          { label: "⬅️ Menu Utama", action: "GOTO_START" }
        ]);
      }, 500);

    } catch (err) {
      setIsTyping(false);
      console.error(err);
      addMessage("bot", "Maaf, terjadi kesalahan koneksi saat menghubungi server.");
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 bg-indigo-600 hover:bg-indigo-700 text-white p-4 rounded-full shadow-xl transition-all hover:scale-105 flex items-center gap-2 group animate-bounce-slow"
      >
        <Bot size={28} />
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 ease-in-out whitespace-nowrap font-medium">
          Chatbot IT
        </span>
      </button>
    );
  }

  return (
    <div className={`fixed bottom-6 right-6 z-50 w-80 md:w-96 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-indigo-500 overflow-hidden flex flex-col transition-all duration-300 ${isMinimized ? 'h-16' : 'h-[500px]'}`}>
      {/* Header */}
      <div className="bg-indigo-600 dark:bg-indigo-700 p-4 flex items-center justify-between text-white shrink-0 shadow-md">
        <div className="flex items-center gap-3">
          <div className="p-1.5 bg-white/20 rounded-lg backdrop-blur-sm">
            <Bot size={20} />
          </div>
          <div>
            <h3 className="font-bold text-sm">SediaBot</h3>
            <p className="text-[10px] text-indigo-100 opacity-90">Asisten Layanan Otomatis</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button 
            onClick={resetChat}
            title="Reset Chat"
            className="p-1.5 hover:bg-white/20 rounded-lg transition"
          >
            <RefreshCw size={16} />
          </button>
          <button 
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-1.5 hover:bg-white/20 rounded-lg transition"
          >
            <Minimize2 size={16} />
          </button>
          <button 
            onClick={() => setIsOpen(false)}
            className="p-1.5 hover:bg-white/20 rounded-lg transition"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Chat Area */}
      {!isMinimized && (
        <>
          <div className="flex-1 overflow-y-auto p-4 bg-slate-50 dark:bg-gray-950 space-y-4 scrollbar-thin scrollbar-thumb-indigo-200 dark:scrollbar-thumb-indigo-900">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div className={`flex items-end gap-2 max-w-[90%] ${msg.sender === "user" ? "flex-row-reverse" : "flex-row"}`}>
                  {/* Avatar */}
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                    msg.sender === "user" ? "bg-indigo-100 text-indigo-600 dark:bg-indigo-900 dark:text-indigo-300" : "bg-indigo-600 text-white"
                  }`}>
                    {msg.sender === "user" ? <User size={14} /> : <Bot size={14} />}
                  </div>

                  {/* Bubble */}
                  <div
                    className={`px-4 py-2.5 text-sm shadow-sm leading-relaxed ${
                      msg.sender === "user"
                        ? "bg-indigo-600 text-white rounded-2xl rounded-tr-none"
                        : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-100 dark:border-gray-700 rounded-2xl rounded-tl-none"
                    }`}
                  >
                    {/* Render Text (String or JSX) */}
                    {isValidElement(msg.text) ? msg.text : <div className="whitespace-pre-line">{msg.text}</div>}
                  </div>
                </div>

                {/* Options (Buttons) */}
                {msg.options && (
                  <div className="mt-2 ml-8 flex flex-wrap gap-2">
                    {msg.options.map((opt, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleOptionClick(opt.action, opt.label)}
                        className="bg-white dark:bg-gray-800 border border-indigo-200 dark:border-indigo-700 text-indigo-600 dark:text-indigo-400 text-xs font-medium px-3 py-1.5 rounded-full hover:bg-indigo-50 dark:hover:bg-gray-700 hover:border-indigo-300 dark:hover:border-indigo-600 transition-all active:scale-95 shadow-sm"
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
                
                {/* Timestamp */}
                <span className={`text-[10px] text-gray-400 dark:text-gray-500 mt-1 mx-9`}>
                   {msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </span>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2 ml-2">
                <div className="w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center">
                  <Bot size={14} color="white" />
                </div>
                <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 px-4 py-3 rounded-2xl rounded-tl-none shadow-sm">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></span>
                    <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce delay-75"></span>
                    <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce delay-150"></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area (Hanya muncul jika inputMode === 'text') */}
          {inputMode === "text" && (
            <form onSubmit={handleInputSubmit} className="p-3 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 flex items-center gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ketik sesuatu..."
                autoFocus
                className="flex-1 bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-gray-100 text-sm rounded-full px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 border border-gray-200 dark:border-gray-700 transition-all placeholder-gray-400 dark:placeholder-gray-500"
              />
              <button
                type="submit"
                disabled={!inputValue.trim()}
                className="p-2.5 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-transform active:scale-95 shadow-sm"
              >
                <Send size={18} />
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
}
