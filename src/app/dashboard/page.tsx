"use client";
import Swal from 'sweetalert2';
import { useSession } from "next-auth/react";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";

export default function Dashboard() {
  const { data: session, status } = useSession();
  const [secretId, setSecretId] = useState("Generating...");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  
  // MENU STATE
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // SECRET AGENT STATES
  const [customSecret, setCustomSecret] = useState("");
  const [bio, setBio] = useState(""); 
  const [targetSecretId, setTargetSecretId] = useState(""); 

  const socketRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated") { router.push("/"); return; }
    
    if (status === "authenticated" && session?.user?.email) {
      fetch("/api/generate-id", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: session.user.email, name: session.user.name })
      })
      .then(res => res.json())
      .then(data => setSecretId(data.secretId))
      .catch(err => setSecretId("Error Loading ID"));

      const socket = new WebSocket('wss://ehld65un17.execute-api.ap-south-1.amazonaws.com/production/');
      socketRef.current = socket;

      socket.onopen = () => {
        console.log("DEBUG: WebSocket connection established!"); 
        socket.send(JSON.stringify({ action: "getHistory" }));
      };

      socket.onerror = (error) => {
        console.error("DEBUG: WebSocket Error:", error);
      };
      
      socket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        console.log("SERVER RESPONSE DATA:", data);
        
        if (data.action === "history" && data.messages) {
          const formattedMessages = data.messages.map((m: any) => ({
            text: m.message,
            isMine: m.sender === "User",
          }));
          setMessages(formattedMessages);
        } else if (data.message && !data.action) {
          setMessages((prev) => [...prev, { text: data.message, isMine: false }]);
        } 
        else if (data.action === "secretNotification") {
          Swal.fire({
            title: '🕵️ Secret Alert Received!',
            text: data.message,
            icon: 'info',
            background: '#111827',
            color: '#10b981',
            confirmButtonColor: '#2563eb'
          });
        }
        else if (data.action === "profileData") {
          Swal.fire({
            title: data.profile.name,
            html: `
              <p style="color: #9ca3af; font-family: monospace; letter-spacing: 2px; font-size: 14px;">${data.profile.secretId}</p>
              <div style="background: #1f2937; padding: 12px sm:padding: 15px; border-radius: 10px; margin-top: 15px; text-align: left;">
                <span style="font-size: 11px; color: #6b7280; text-transform: uppercase; font-weight: bold;">Biography</span>
                <p style="color: #ffffff; margin-top: 5px; font-size: 14px sm:font-size: 15px;">${data.profile.bio}</p>
              </div>
            `,
            imageUrl: 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png', 
            imageWidth: 70,
            imageHeight: 70,
            imageAlt: 'Avatar',
            background: '#111827',
            color: '#ffffff',
            confirmButtonColor: '#2563eb'
          });
        }
        else if (data.action === "profileError") {
          Swal.fire({ icon: 'error', title: 'Not Found', text: data.message, background: '#1f2937', color: '#fff' });
        }
      };

      return () => socket.close();
    }
  }, [session, status, router]);

  const sendMessage = () => {
    if (input.trim() && socketRef.current) {
      socketRef.current.send(JSON.stringify({ action: "sendMessage", message: input }));
      setMessages((prev) => [...prev, { text: input, isMine: true }]);
      setInput("");
    }
  };

  const saveSecretSettings = () => {
    if (socketRef.current) {
       socketRef.current.send(JSON.stringify({ 
           action: "updateSettings", 
           email: session?.user?.email, // <-- INTHA LINE PUDHUSA ADD AAGIRUKKU
           secretMessage: customSecret, 
           bio: bio 
       }));
       Swal.fire({
         title: 'Saved!',
         text: 'Profile & Settings updated successfully!',
         icon: 'success',
         background: '#1f2937',
         color: '#ffffff',
         confirmButtonColor: '#2563eb'
       });
    }
  };

  const triggerSilentSignal = () => {
    if (targetSecretId.trim() && socketRef.current) {
       socketRef.current.send(JSON.stringify({ action: "chatOpened", targetSecretId: targetSecretId }));
       Swal.fire({
         title: 'Connected!',
         text: 'Secure connection initiated in background!',
         icon: 'success',
         background: '#1f2937',
         color: '#ffffff',
         confirmButtonColor: '#2563eb'
       });
    }
  };

  const viewTargetProfile = () => {
    if (targetSecretId.trim() && socketRef.current) {
       socketRef.current.send(JSON.stringify({ action: "getUserProfile", targetSecretId: targetSecretId }));
    } else {
       Swal.fire({ icon: 'warning', title: 'Oops', text: 'Enter a Secret ID first!', background: '#1f2937', color: '#fff' });
    }
  };

  if (status === "loading") return <div className="min-h-screen bg-gray-950 flex items-center justify-center text-white">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col relative overflow-hidden">
      
      {/* Top Navbar */}
      <div className="p-3 sm:p-4 border-b border-gray-800 flex justify-between items-center bg-gray-950 sticky top-0 z-40">
        <div className="flex items-center gap-3 sm:gap-4">
          <button onClick={() => setIsMenuOpen(true)} className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors">
            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
          <h1 className="font-bold text-lg sm:text-xl tracking-widest text-gray-200">SECRET CHAT</h1>
        </div>
      </div>

      {/* Drawer Overlay */}
      {isMenuOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-40 backdrop-blur-sm transition-opacity" onClick={() => setIsMenuOpen(false)}></div>
      )}

      {/* Hamburger Drawer */}
      <aside className={`fixed top-0 left-0 h-full w-4/5 max-w-sm bg-gray-950 border-r border-gray-800 z-50 transform transition-transform duration-300 ease-out ${isMenuOpen ? "translate-x-0" : "-translate-x-full"} overflow-y-auto`}>
        <div className="p-4 flex justify-between items-center border-b border-gray-800 sticky top-0 bg-gray-950 z-10">
          <h2 className="font-bold tracking-widest text-gray-300 text-sm sm:text-base">SETTINGS</h2>
          <button onClick={() => setIsMenuOpen(false)} className="text-gray-400 hover:text-white p-2 text-xl">✕</button>
        </div>

        <div className="p-4 sm:p-6 space-y-6">
            {/* Profile Card */}
            <div className="bg-gray-900 p-5 rounded-3xl border border-gray-800 w-full text-center shadow-lg">
              <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto bg-gray-800 rounded-full flex items-center justify-center mb-3 sm:mb-4 text-2xl sm:text-3xl shadow-inner border border-gray-700">👤</div>
              <h1 className="text-lg sm:text-xl font-bold truncate px-2">{session?.user?.name}</h1>
              <p className="text-gray-400 text-xs sm:text-sm mb-4 truncate px-2">{session?.user?.email}</p>

              <p className="text-gray-500 text-[10px] sm:text-xs uppercase tracking-widest">Secret ID</p>
              <div className="mt-2 py-2 sm:py-3 bg-gray-950 rounded-xl border border-blue-500 text-blue-400 font-mono font-bold tracking-widest shadow-inner text-sm sm:text-base">
                {secretId}
              </div>
              <button onClick={() => navigator.clipboard.writeText(secretId)} className="mt-3 text-xs sm:text-sm text-gray-400 hover:text-white transition-colors">
                Copy ID
              </button>
            </div>

            {/* Profile Details Edit */}
            <div className="bg-gray-900 p-5 rounded-3xl border border-gray-800 w-full shadow-lg">
              <h2 className="text-xs sm:text-sm font-bold text-gray-300 mb-3 uppercase tracking-widest flex items-center gap-2">
                📝 Edit Profile
              </h2>
              <textarea
                placeholder="Enter your Bio (Secret Agent Info)..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full bg-gray-950 p-3 rounded-xl text-xs sm:text-sm border border-gray-700 focus:outline-none mb-4 placeholder-gray-600 text-white resize-none"
                rows={3}
              />

              <h2 className="text-xs sm:text-sm font-bold text-gray-300 mb-3 uppercase tracking-widest flex items-center gap-2">
                🕵️ Auto-Reply Signal
              </h2>
              <input
                type="text"
                placeholder="e.g., Ready to buy and eat"
                value={customSecret}
                onChange={(e) => setCustomSecret(e.target.value)}
                className="w-full bg-gray-950 p-3 rounded-xl text-xs sm:text-sm border border-gray-700 focus:outline-none mb-4 placeholder-gray-600 text-white"
              />
              <button
                onClick={saveSecretSettings}
                className="w-full bg-blue-600 hover:bg-blue-700 p-3 rounded-xl text-sm font-bold transition-colors shadow-lg active:scale-95">
                Save Changes
              </button>
            </div>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 p-3 sm:p-4 md:p-8 flex flex-col justify-center max-w-4xl mx-auto w-full h-[calc(100vh-60px)]">

        {/* Connection Trigger - Mobile Responsive (Stack on small screens) */}
        <div className="mb-3 sm:mb-4 flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            placeholder="Friend's Secret ID (e.g., HAZU-1234)"
            value={targetSecretId}
            onChange={(e) => setTargetSecretId(e.target.value)}
            className="flex-1 bg-gray-900 p-3 sm:p-4 rounded-xl sm:rounded-2xl text-sm border border-gray-800 focus:outline-none placeholder-gray-600 font-mono text-white shadow-inner"
          />
          <button onClick={triggerSilentSignal} className="w-full sm:w-auto bg-gray-800 hover:bg-gray-700 px-6 py-3 sm:py-4 rounded-xl sm:rounded-2xl text-sm font-bold border border-gray-700 transition-colors shadow-lg active:scale-95">
            Connect Securely
          </button>
        </div>

        {/* Chat Box - Adjust height for mobile viewport */}
        <div className="bg-gray-900 p-3 sm:p-6 rounded-2xl sm:rounded-3xl border border-gray-800 flex-1 flex flex-col shadow-2xl relative min-h-0">

          {/* Chat Header */}
          <div className="flex flex-wrap justify-between items-center mb-3 sm:mb-4 border-b border-gray-800 pb-2 sm:pb-3 gap-2">
            <h2 className="text-base sm:text-lg font-bold text-gray-200 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                Secure Room
            </h2>
            {targetSecretId && (
              <button
                onClick={viewTargetProfile}
                className="flex items-center gap-1 sm:gap-2 bg-gray-800 hover:bg-gray-700 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-bold text-blue-400 transition-colors border border-gray-700 shadow-md active:scale-95"
              >
                👤 <span className="hidden sm:inline">View Profile</span><span className="sm:hidden">Profile</span>
              </button>
            )}
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto mb-3 sm:mb-4 space-y-2 sm:space-y-3 bg-gray-950 p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-gray-800 shadow-inner custom-scrollbar">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.isMine ? "justify-end" : "justify-start"}`}>
                <div className={`px-3 py-2 sm:px-4 sm:py-2 rounded-2xl text-xs sm:text-sm max-w-[85%] sm:max-w-[80%] shadow-md break-words ${msg.isMine ? "bg-blue-600 rounded-br-none text-white" : "bg-gray-800 rounded-bl-none text-gray-200"}`}>
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          {/* Message Input - Mobile Responsive */}
          <div className="flex gap-2 shrink-0">
            <input
              className="flex-1 bg-gray-800 p-3 sm:p-4 rounded-xl sm:rounded-2xl text-xs sm:text-sm border border-gray-700 focus:outline-none text-white placeholder-gray-500 shadow-inner"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Type a secure message..."
            />
            <button onClick={sendMessage} className="bg-blue-600 hover:bg-blue-700 px-5 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl text-sm font-bold transition-colors shadow-lg active:scale-95">
              Send
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}