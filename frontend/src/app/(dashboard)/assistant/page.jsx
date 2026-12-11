"use client";
import { useState } from "react";
import { Bot, Send, Mic, Volume2, Plus } from "lucide-react";
import { useLanguage } from "@/features/i18n/language-context";
import { PageHeader } from "@/components/shared/page-header";
import { CitationCard } from "@/components/shared/citation-card";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
const INITIAL_MESSAGES = {
    en: [
        {
            id: "m1",
            role: "assistant",
            text: "Hello! I am the KrishiNest-AI Agriculture Assistant. Ask about seedling care, irrigation schedules, soil NPK interpretation, or government schemes in English, తెలుగు, or हिन्दी.",
            citations: [
                {
                    sourceTitle: "IIHR Nursery Pro-Tray Management Manual",
                    excerpt: "Maintain coco-peat moisture between 55% and 65% during germination; harden seedlings 5 days prior to field transplanting.",
                    category: "Nursery SOP",
                },
            ],
        },
    ],
    te: [
        {
            id: "m1",
            role: "assistant",
            text: "నమస్కారం! నేను KrishiNest-AI వ్యవసాయ సహాయకుడిని. నారు పెంపకం, నీటిపారుదల, నేల పరీక్షలు మరియు ప్రభుత్వ పథకాల గురించి తెలుగులో అడగండి.",
            citations: [
                {
                    sourceTitle: "IIHR నర్సరీ ప్రో-ట్రే మార్గదర్శి",
                    excerpt: "మొలకెత్తే సమయంలో కోకోపీట్ తేమను 55%–65% మధ్య ఉంచాలి మరియు నాటడానికి 5 రోజుల ముందు హార్డెనింగ్ చేయాలి.",
                    category: "నర్సరీ SOP",
                },
            ],
        },
    ],
    hi: [
        {
            id: "m1",
            role: "assistant",
            text: "नमस्ते! मैं KrishiNest-AI कृषि सहायक हूँ। पौध देखभाल, सिंचाई, मृदा परीक्षण और सरकारी योजनाओं के बारे में हिन्दी में पूछें।",
            citations: [
                {
                    sourceTitle: "IIHR नर्सरी प्रो-ट्रे मार्गदर्शिका",
                    excerpt: "अंकुरण के समय कोकोपीट की नमी 55%–65% बनाए रखें और रोपाई से 5 दिन पहले हार्डनिंग करें।",
                    category: "नर्सरी SOP",
                },
            ],
        },
    ],
};
export default function AssistantPage() {
    const { language } = useLanguage();
    const [threads, setThreads] = useState(INITIAL_MESSAGES);
    const [input, setInput] = useState("");
    const messages = threads[language];
    const handleSend = (e) => {
        e.preventDefault();
        const text = input.trim();
        if (!text)
            return;
        const replyText = language === "te"
            ? `మీ ప్రశ్న ("${text}") నమోదు చేయబడింది. Module 25 FastAPI RAG సేవ కనెక్ట్ అయిన తర్వాత Firestore వెక్టర్ డాక్యుమెంట్ల ఆధారంగా సమాధానం ఇస్తుంది.`
            : language === "hi"
                ? `आपका प्रश्न ("${text}") प्राप्त हुआ। Module 25 FastAPI RAG सेवा जुड़ने पर Firestore दस्तावेज़ों से प्रमाणित उत्तर मिलेगा।`
                : `Recorded your question ("${text}"). Once FastAPI Module 25 (RAG Vector Search) is deployed, responses will stream directly from verified Firestore agriculture_documents.`;
        setThreads((prev) => ({
            ...prev,
            [language]: [
                ...prev[language],
                { id: `u-${Date.now()}`, role: "user", text },
                {
                    id: `a-${Date.now() + 1}`,
                    role: "assistant",
                    text: replyText,
                    citations: [
                        {
                            sourceTitle: "KrishiNest-AI Agronomy Knowledge Base",
                            excerpt: "Grounded responses cite verified ICAR/IIHR documents stored in Firestore agriculture_documents.",
                            category: "RAG Preview",
                        },
                    ],
                },
            ],
        }));
        setInput("");
    };
    const speakText = (text) => {
        if (typeof window === "undefined" || !("speechSynthesis" in window))
            return;
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang =
            language === "te" ? "te-IN" : language === "hi" ? "hi-IN" : "en-IN";
        window.speechSynthesis.speak(utterance);
    };
    return (<div className="space-y-6">
      <PageHeader title="Multilingual AI Agriculture Assistant" description="Chat in English, తెలుగు, or हिन्दी with RAG citations and accessible speech playback." breadcrumbs={[{ label: "Home", href: "/" }, { label: "AI Assistant" }]} actions={<div className="flex items-center gap-2">
            <LanguageSwitcher />
            <Button variant="outline" size="sm" onClick={() => setThreads(INITIAL_MESSAGES)}>
              <Plus className="h-4 w-4"/>
              New chat
            </Button>
          </div>}/>

      <DemoModuleNotice moduleName="Multilingual AI Chatbot & RAG (Module 25)"/>

      <Card className="flex min-h-[420px] flex-col sm:min-h-[520px]">
        <CardContent className="flex flex-1 flex-col justify-between gap-4 p-5">
          <div className="space-y-4 overflow-y-auto pr-1">
            {messages.map((msg) => (<div key={msg.id} className={`flex flex-col gap-2 ${msg.role === "user" ? "items-end" : "items-start"}`}>
                <div className={`max-w-2xl rounded-[12px] px-4 py-3 text-sm font-normal ${msg.role === "user"
                ? "bg-[#0A5030] text-white"
                : "border border-[#E2E8E3] bg-[#F7F9F7] text-[#17251D]"}`}>
                  <div className="mb-1 flex items-center justify-between gap-3 text-[11px] opacity-80">
                    <span className="inline-flex items-center gap-1 font-medium">
                      {msg.role === "assistant" && <Bot className="h-3.5 w-3.5"/>}
                      {msg.role === "assistant" ? "KrishiNest-AI" : "You"}
                    </span>
                    {msg.role === "assistant" && (<button type="button" onClick={() => speakText(msg.text)} className="inline-flex items-center gap-1 hover:underline" aria-label="Read message aloud">
                        <Volume2 className="h-3.5 w-3.5"/>
                        Listen
                      </button>)}
                  </div>
                  <p className="leading-relaxed">{msg.text}</p>
                </div>

                {msg.citations && msg.citations.length > 0 && (<div className="grid max-w-2xl gap-2 sm:grid-cols-1">
                    {msg.citations.map((c, idx) => (<CitationCard key={idx} {...c}/>))}
                  </div>)}
              </div>))}
          </div>

          <form onSubmit={handleSend} className="flex flex-col gap-2 border-t border-[#E2E8E3] pt-4 sm:flex-row">
            <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder={language === "te"
            ? "నారు లేదా పంట సమస్యను ఇక్కడ టైప్ చేయండి..."
            : language === "hi"
                ? "अपना कृषि प्रश्न यहाँ लिखें..."
                : "Ask about seedling care, disease prevention, or schemes..."} aria-label="Ask AI Assistant"/>
            <div className="flex gap-2">
              <Button type="button" variant="outline" size="icon" title="Voice input uses browser speech API when available" aria-label="Voice input">
                <Mic className="h-4 w-4"/>
              </Button>
              <Button type="submit" className="px-5">
                <Send className="h-4 w-4"/>
                Send
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>);
}
