"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bot, Send, Volume2, Plus, Mic, MicOff } from "lucide-react";
import { useLanguage } from "@/features/i18n/language-context";
import { useAuth } from "@/features/auth/auth-context";
import { PageHeader } from "@/components/shared/page-header";
import { apiClient } from "@/lib/api-client";

const copy = {
  en: { greeting: "Hello! Ask me about your nursery batches, trays, seed inventory or seedling care.", placeholder: "Ask a nursery question...", send: "Send", thinking: "Checking nursery records...", listen: "Listen", newChat: "New chat" },
  te: { greeting: "\u0c28\u0c2e\u0c38\u0c4d\u0c15\u0c3e\u0c30\u0c02! \u0c2e\u0c40 \u0c28\u0c30\u0c4d\u0c38\u0c30\u0c40 \u0c2c\u0c4d\u0c2f\u0c3e\u0c1a\u0c4d\u0c32\u0c41, \u0c1f\u0c4d\u0c30\u0c47\u0c32\u0c41, \u0c35\u0c3f\u0c24\u0c4d\u0c24\u0c28\u0c3e\u0c32\u0c41 \u0c32\u0c47\u0c26\u0c3e \u0c2e\u0c4a\u0c15\u0c4d\u0c15\u0c32 \u0c38\u0c02\u0c30\u0c15\u0c4d\u0c37\u0c23 \u0c17\u0c41\u0c30\u0c3f\u0c02\u0c1a\u0c3f \u0c05\u0c21\u0c17\u0c02\u0c21\u0c3f.", placeholder: "\u0c28\u0c30\u0c4d\u0c38\u0c30\u0c40 \u0c17\u0c41\u0c30\u0c3f\u0c02\u0c1a\u0c3f \u0c05\u0c21\u0c17\u0c02\u0c21\u0c3f...", send: "\u0c2a\u0c02\u0c2a\u0c02\u0c21\u0c3f", thinking: "\u0c28\u0c30\u0c4d\u0c38\u0c30\u0c40 \u0c30\u0c3f\u0c15\u0c3e\u0c30\u0c4d\u0c21\u0c41\u0c32\u0c28\u0c41 \u0c2a\u0c30\u0c3f\u0c36\u0c40\u0c32\u0c3f\u0c38\u0c4d\u0c24\u0c41\u0c28\u0c4d\u0c28\u0c3e\u0c28\u0c41...", listen: "\u0c35\u0c3f\u0c28\u0c02\u0c21\u0c3f", newChat: "\u0c15\u0c4a\u0c24\u0c4d\u0c24 \u0c1a\u0c3e\u0c1f\u0c4d" },
  hi: { greeting: "\u0928\u092e\u0938\u094d\u0924\u0947! \u0905\u092a\u0928\u0940 \u0928\u0930\u094d\u0938\u0930\u0940 \u0915\u0947 \u092c\u0948\u091a, \u091f\u094d\u0930\u0947, \u092c\u0940\u091c \u092f\u093e \u092a\u094c\u0927\u094b\u0902 \u0915\u0940 \u0926\u0947\u0916\u092d\u093e\u0932 \u0915\u0947 \u092c\u093e\u0930\u0947 \u092e\u0947\u0902 \u092a\u0942\u091b\u0947\u0902\u0964", placeholder: "\u0928\u0930\u094d\u0938\u0930\u0940 \u0938\u0947 \u091c\u0941\u0921\u093c\u093e \u0938\u0935\u093e\u0932 \u092a\u0942\u091b\u0947\u0902...", send: "\u092d\u0947\u091c\u0947\u0902", thinking: "\u0928\u0930\u094d\u0938\u0930\u0940 \u0930\u093f\u0915\u0949\u0930\u094d\u0921 \u0926\u0947\u0916 \u0930\u0939\u0947 \u0939\u0948\u0902...", listen: "\u0938\u0941\u0928\u0947\u0902", newChat: "\u0928\u0908 \u091a\u0948\u091f" },
};
const farmerCopy = {
  en: { greeting: "Hello! Ask about crops, planting, soil, irrigation, pests or harvest planning.", placeholder: "Ask a farming question...", thinking: "Preparing farming guidance..." },
  te: { greeting: "\u0c28\u0c2e\u0c38\u0c4d\u0c15\u0c3e\u0c30\u0c02! \u0c2a\u0c02\u0c1f\u0c32\u0c41, \u0c28\u0c3e\u0c1f\u0c21\u0c02, \u0c28\u0c47\u0c32, \u0c28\u0c40\u0c1f\u0c3f \u0c2a\u0c3e\u0c30\u0c41\u0c26\u0c32, \u0c1a\u0c40\u0c21\u0c2a\u0c40\u0c21\u0c32\u0c41 \u0c32\u0c47\u0c26\u0c3e \u0c15\u0c4b\u0c24 \u0c17\u0c41\u0c30\u0c3f\u0c02\u0c1a\u0c3f \u0c05\u0c21\u0c17\u0c02\u0c21\u0c3f.", placeholder: "\u0c35\u0c4d\u0c2f\u0c35\u0c38\u0c3e\u0c2f\u0c02 \u0c17\u0c41\u0c30\u0c3f\u0c02\u0c1a\u0c3f \u0c2e\u0c40 \u0c2a\u0c4d\u0c30\u0c36\u0c4d\u0c28 \u0c05\u0c21\u0c17\u0c02\u0c21\u0c3f...", thinking: "\u0c35\u0c4d\u0c2f\u0c35\u0c38\u0c3e\u0c2f \u0c38\u0c32\u0c39\u0c3e\u0c32\u0c28\u0c41 \u0c38\u0c3f\u0c26\u0c4d\u0c27\u0c02 \u0c1a\u0c47\u0c38\u0c4d\u0c24\u0c41\u0c28\u0c4d\u0c28\u0c3e\u0c28\u0c41..." },
  hi: { greeting: "\u0928\u092e\u0938\u094d\u0924\u0947! \u092b\u0938\u0932\u094b\u0902, \u092c\u0941\u0935\u093e\u0908, \u092e\u093f\u091f\u094d\u091f\u0940, \u0938\u093f\u0902\u091a\u093e\u0908, \u0915\u0940\u091f\u094b\u0902 \u092f\u093e \u0915\u091f\u093e\u0908 \u0915\u0940 \u092f\u094b\u091c\u0928\u093e \u0915\u0947 \u092c\u093e\u0930\u0947 \u092e\u0947\u0902 \u092a\u0942\u091b\u0947\u0902\u0964", placeholder: "\u0916\u0947\u0924\u0940 \u0938\u0947 \u091c\u0941\u0921\u093c\u093e \u0938\u0935\u093e\u0932 \u092a\u0942\u091b\u0947\u0902...", thinking: "\u0916\u0947\u0924\u0940 \u0915\u0947 \u0932\u093f\u090f \u0938\u0932\u093e\u0939 \u0924\u0948\u092f\u093e\u0930 \u0915\u0930 \u0930\u0939\u0947 \u0939\u0948\u0902..." },
};
export default function AssistantPage() {
  const { language } = useLanguage(); const { isLoading, isAuthenticated, role } = useAuth();
  const [messages, setMessages] = useState([]), [input, setInput] = useState(""), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const [listening, setListening] = useState(false), [voiceError, setVoiceError] = useState(""), [autoSpeak, setAutoSpeak] = useState(false);
  const recognition = useRef(null), autoSpeakRef = useRef(false), audioRef = useRef(null), speechVersion = useRef(0);
  const [audioSrc, setAudioSrc] = useState(""), [speechLoading, setSpeechLoading] = useState(false);
  const generation = useRef(0), bottom = useRef(null);
  const isFarmer = role === "farmer";
  const text = { ...(copy[language] || copy.en), ...(isFarmer ? farmerCopy[language] || farmerCopy.en : {}) };
  const assistantLanguage = ["en", "hi", "te"].includes(language) ? language : "en";
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [messages, busy]);
  useEffect(() => () => { speechVersion.current += 1; recognition.current?.abort(); window.speechSynthesis?.cancel(); audioRef.current?.pause(); }, []);
  useEffect(() => { recognition.current?.abort(); recognition.current = null; setListening(false); setVoiceError(""); speechVersion.current += 1; setAudioSrc(""); setSpeechLoading(false); audioRef.current?.pause(); window.speechSynthesis?.cancel(); }, [language]);
  function startVoice() {
    if (listening) { recognition.current?.stop(); return; }
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) { setVoiceError("Voice input is not supported in this browser. You can type your question instead."); return; }
    const instance = new Recognition(); recognition.current = instance;
    instance.lang = ({ en: "en-IN", hi: "hi-IN", te: "te-IN" })[language] || "en-IN";
    instance.interimResults = false; instance.continuous = false;
    instance.onresult = event => { const transcript = Array.from(event.results).map(result => result[0]?.transcript || "").join(" ").trim(); if (transcript) setInput(old => `${old}${old.trim() ? " " : ""}${transcript}`.slice(0, 2500)); };
    instance.onerror = event => { if (event.error === "aborted") return; setVoiceError(event.error === "not-allowed" || event.error === "service-not-allowed" ? "Microphone access was denied. Allow microphone access in your browser." : event.error === "no-speech" ? "No speech detected. Try again." : "Voice input could not start. Check your microphone and connection."); };
    instance.onend = () => { if (recognition.current === instance) { recognition.current = null; setListening(false); } };
    setVoiceError(""); setAutoSpeak(true); autoSpeakRef.current = true;
    try { instance.start(); setListening(true); } catch { recognition.current = null; setVoiceError("Voice input could not start. Try again."); }
  }
  function newChat() { generation.current += 1; setMessages([]); setInput(""); setError(""); setBusy(false); recognition.current?.abort(); recognition.current = null; setListening(false); setVoiceError(""); speechVersion.current += 1; setAudioSrc(""); setSpeechLoading(false); audioRef.current?.pause(); window.speechSynthesis?.cancel(); }
  async function send(event) {
    event.preventDefault(); const question = input.trim(); if (!question || busy) return; recognition.current?.abort(); recognition.current = null; setListening(false);
    const version = generation.current, history = messages.slice(-8).map(message => ({ role: message.role, content: message.text.slice(0, 2500) }));
    setMessages(old => [...old, { role: "user", text: question }]); setInput(""); setError(""); setBusy(true);
    try { const response = await apiClient.askNurseryAssistant({ message: question, language: assistantLanguage, history }); if (version === generation.current) { const reply = { role: "assistant", text: response.answer.replace(/\*/g, ""), asOf: response.as_of, truncated: response.truncated, language: assistantLanguage }; setMessages(old => [...old, reply]); if (autoSpeakRef.current) speak(reply); } }
    catch (err) { if (version === generation.current) { setError(err.message || "Could not get an answer. Try again."); setMessages(old => old.slice(0, -1)); setInput(question); } }
    finally { if (version === generation.current) setBusy(false); }
  }
  async function speak(message) {
    const version = ++speechVersion.current;
    audioRef.current?.pause(); setAudioSrc(""); setVoiceError(""); setSpeechLoading(false); window.speechSynthesis?.cancel();
    const selected = message.language || language;
    const lang = ({ en: "en-IN", hi: "hi-IN", te: "te-IN" })[selected] || "en-IN";
    const voices = window.speechSynthesis?.getVoices() || [];
    const voice = voices.find(item => item.lang.toLowerCase() === lang.toLowerCase()) || voices.find(item => item.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
    if (voice && "speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(message.text); utterance.lang = lang; utterance.voice = voice;
      utterance.onerror = () => { if (version === speechVersion.current) void cloudSpeech(message, version); };
      window.speechSynthesis.speak(utterance); return;
    }
    await cloudSpeech(message, version);
  }
  async function cloudSpeech(message, version) {
    if (message.text.length > 3000) { setVoiceError("This reply is too long for cloud voice. Ask a shorter question or read the reply on screen."); return; }
    setSpeechLoading(true);
    try {
      const audio = await apiClient.nurserySpeech({ text: message.text, language: message.language || assistantLanguage });
      if (version !== speechVersion.current) return;
      setAudioSrc(`data:${audio.content_type};base64,${audio.audio}`);
    } catch (err) { if (version === speechVersion.current) setVoiceError(err.message || "Cloud voice is unavailable. Try again."); }
    finally { if (version === speechVersion.current) setSpeechLoading(false); }
  }
  if (isLoading) return <p>Loading your assistant...</p>;
  if (!isAuthenticated) return <div className="rounded-xl border bg-white p-6"><h1 className="font-semibold">Sign in required</h1><p className="mt-2 text-sm text-slate-600">Sign in to use the KrishiNest assistant.</p><Link href="/login" className="mt-3 inline-block text-sm text-green-800 underline">Sign in</Link></div>;
  if (!isFarmer && role !== "nursery_owner") return <div role="alert" className="rounded-xl border bg-white p-6"><h1 className="font-semibold">Assistant access unavailable</h1><p className="mt-2 text-sm text-slate-600">The assistant is available to farmers and nursery owners.</p></div>;
  return <div className="space-y-6"><PageHeader title={isFarmer ? "Farming assistant" : "Nursery assistant"} description={isFarmer ? "Ask about crop care, planting and farm planning in English, Telugu or Hindi." : "Ask about your nursery in English, Telugu or Hindi."} breadcrumbs={[{ label: isFarmer ? "Farm" : "Nursery", href: isFarmer ? "/farmer" : "/nursery" }, { label: "Assistant" }]} actions={<div className="flex items-center gap-2"><button type="button" onClick={newChat} className="flex items-center gap-1 rounded-lg border bg-white px-3 py-2 text-sm"><Plus size={16}/>{text.newChat}</button></div>}/>
    <div className="rounded-lg border border-green-100 bg-green-50 p-3 text-sm text-green-900">{isFarmer ? "Saved land, plot and crop details may be included to answer your question. Precise coordinates and private notes are not sent. Your question and recent chat are sent to OpenRouter. Chat is not saved." : "Matching nursery page guidance and relevant owner records are sent to OpenRouter with your question and recent chat. Customer names, private notes and map coordinates are excluded. Chat is not saved."}</div>
    <section className="flex min-h-[520px] flex-col rounded-xl border bg-white p-5"><div className="flex-1 space-y-4 overflow-y-auto"><div className="max-w-2xl rounded-xl border bg-[#f7faf7] p-4 text-sm"><span className="mb-2 flex items-center gap-1 font-semibold text-green-800"><Bot size={16}/> KrishiNest AI</span>{text.greeting}</div>{messages.map((message, index) => <div key={index} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}><div className={`max-w-2xl whitespace-pre-wrap rounded-xl p-4 text-sm ${message.role === "user" ? "bg-green-900 text-white" : "border bg-[#f7faf7] text-slate-800"}`}><div className="mb-2 flex items-center justify-between gap-5 text-xs opacity-80"><span>{message.role === "user" ? "You" : "KrishiNest AI"}</span>{message.role === "assistant" && <button type="button" onClick={() => speak(message)} className="flex items-center gap-1 underline"><Volume2 size={14}/>{text.listen}</button>}</div>{message.text}{message.asOf && <p className="mt-3 text-xs text-slate-500">{isFarmer ? "Farmer" : "Nursery"} snapshot: {new Date(message.asOf).toLocaleString()}{message.truncated ? " - some records omitted" : ""}</p>}</div></div>)}{busy && <p role="status" className="text-sm text-slate-500">{text.thinking}</p>}<div ref={bottom}/></div>
    {speechLoading && <p role="status" className="mt-3 text-sm text-slate-500">Preparing cloud voice...</p>}{audioSrc && <audio ref={audioRef} controls autoPlay className="mt-3 w-full" src={audioSrc}>Your browser does not support audio playback.</audio>}{voiceError && <p role="alert" className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{voiceError}</p>}{error && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}<form onSubmit={send} className="mt-4 flex gap-2 border-t pt-4"><label className="sr-only" htmlFor="assistant-question">Question</label><input id="assistant-question" className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm" value={input} onChange={e => setInput(e.target.value)} maxLength={2500} placeholder={text.placeholder}/><button type="button" disabled={busy} onClick={startVoice} aria-pressed={listening} aria-label={listening ? "Stop voice input" : "Start voice input"} title={listening ? "Stop voice input" : "Speak your question"} className={`rounded-lg border px-3 py-2 disabled:opacity-50 ${listening ? "bg-red-50 text-red-700" : "text-green-800"}`}>{listening ? <MicOff size={18}/> : <Mic size={18}/>}</button><button type="submit" disabled={busy || !input.trim()} className="flex items-center gap-2 rounded-lg bg-green-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"><Send size={16}/>{text.send}</button></form><div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500"><label className="flex items-center gap-2"><input type="checkbox" checked={autoSpeak} onChange={e => { setAutoSpeak(e.target.checked); autoSpeakRef.current = e.target.checked; if (!e.target.checked) { speechVersion.current += 1; setAudioSrc(""); setSpeechLoading(false); audioRef.current?.pause(); window.speechSynthesis?.cancel(); } }}/> Speak replies automatically</label>{listening && <span role="status">Listening... Speak in the selected language, then review the text before sending.</span>}</div><p className="mt-3 text-xs text-slate-500">When a device voice is unavailable, reply text is sent to OpenRouter for cloud speech, subject to service limits. AI answers can be inaccurate. Verify important decisions with your records and a local agricultural expert.</p></section></div>;
}
