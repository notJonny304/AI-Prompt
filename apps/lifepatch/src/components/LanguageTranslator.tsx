import { useState } from 'react';
import { ArrowRightLeft, Copy, Volume2 } from 'lucide-react';

const LANGUAGES = [
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'ko', label: 'Korean', flag: '🇰🇷' },
  { code: 'zh', label: 'Chinese', flag: '🇨🇳' },
  { code: 'ja', label: 'Japanese', flag: '🇯🇵' },
  { code: 'es', label: 'Spanish', flag: '🇪🇸' },
  { code: 'fr', label: 'French', flag: '🇫🇷' },
  { code: 'de', label: 'German', flag: '🇩🇪' },
  { code: 'pt', label: 'Portuguese', flag: '🇧🇷' },
  { code: 'ru', label: 'Russian', flag: '🇷🇺' },
  { code: 'ar', label: 'Arabic', flag: '🇸🇦' },
  { code: 'hi', label: 'Hindi', flag: '🇮🇳' },
  { code: 'it', label: 'Italian', flag: '🇮🇹' },
  { code: 'vi', label: 'Vietnamese', flag: '🇻🇳' },
  { code: 'th', label: 'Thai', flag: '🇹🇭' },
  { code: 'tr', label: 'Turkish', flag: '🇹🇷' },
  { code: 'nl', label: 'Dutch', flag: '🇳🇱' },
  { code: 'pl', label: 'Polish', flag: '🇵🇱' },
  { code: 'sv', label: 'Swedish', flag: '🇸🇪' },
  { code: 'id', label: 'Indonesian', flag: '🇮🇩' },
  { code: 'uk', label: 'Ukrainian', flag: '🇺🇦' },
];

// Offline dictionary for common phrases (works without API)
const DICT: Record<string, Record<string, string>> = {
  'hello': { ko: '안녕하세요', zh: '你好', ja: 'こんにちは', es: 'Hola', fr: 'Bonjour', de: 'Hallo', pt: 'Olá', ru: 'Привет', ar: 'مرحبا', hi: 'नमस्ते', it: 'Ciao', vi: 'Xin chào', th: 'สวัสดี', tr: 'Merhaba', nl: 'Hallo', pl: 'Cześć', sv: 'Hej', id: 'Halo', uk: 'Привіт' },
  'goodbye': { ko: '안녕히 가세요', zh: '再见', ja: 'さようなら', es: 'Adiós', fr: 'Au revoir', de: 'Auf Wiedersehen', pt: 'Adeus', ru: 'До свидания', ar: 'مع السلامة', hi: 'अलविदा', it: 'Arrivederci', vi: 'Tạm biệt', th: 'ลาก่อน', tr: 'Hoşça kal', nl: 'Tot ziens', pl: 'Do widzenia', sv: 'Hejdå', id: 'Selamat tinggal', uk: 'До побачення' },
  'thank you': { ko: '감사합니다', zh: '谢谢', ja: 'ありがとう', es: 'Gracias', fr: 'Merci', de: 'Danke', pt: 'Obrigado', ru: 'Спасибо', ar: 'شكرا', hi: 'धन्यवाद', it: 'Grazie', vi: 'Cảm ơn', th: 'ขอบคุณ', tr: 'Teşekkürler', nl: 'Dank je', pl: 'Dziękuję', sv: 'Tack', id: 'Terima kasih', uk: 'Дякую' },
  'yes': { ko: '네', zh: '是', ja: 'はい', es: 'Sí', fr: 'Oui', de: 'Ja', pt: 'Sim', ru: 'Да', ar: 'نعم', hi: 'हाँ', it: 'Sì', vi: 'Vâng', th: 'ใช่', tr: 'Evet', nl: 'Ja', pl: 'Tak', sv: 'Ja', id: 'Ya', uk: 'Так' },
  'no': { ko: '아니요', zh: '不', ja: 'いいえ', es: 'No', fr: 'Non', de: 'Nein', pt: 'Não', ru: 'Нет', ar: 'لا', hi: 'नहीं', it: 'No', vi: 'Không', th: 'ไม่', tr: 'Hayır', nl: 'Nee', pl: 'Nie', sv: 'Nej', id: 'Tidak', uk: 'Ні' },
  'please': { ko: '제발', zh: '请', ja: 'お願いします', es: 'Por favor', fr: "S'il vous plaît", de: 'Bitte', pt: 'Por favor', ru: 'Пожалуйста', ar: 'من فضلك', hi: 'कृपया', it: 'Per favore', vi: 'Xin vui lòng', th: 'กรุณา', tr: 'Lütfen', nl: 'Alstublieft', pl: 'Proszę', sv: 'Snälla', id: 'Tolong', uk: 'Будь ласка' },
  'how are you': { ko: '어떻게 지내세요?', zh: '你好吗？', ja: 'お元気ですか？', es: '¿Cómo estás?', fr: 'Comment allez-vous?', de: 'Wie geht es Ihnen?', pt: 'Como você está?', ru: 'Как дела?', ar: 'كيف حالك؟', hi: 'आप कैसे हैं?', it: 'Come stai?', vi: 'Bạn khỏe không?', th: 'สบายดีไหม?', tr: 'Nasılsınız?', nl: 'Hoe gaat het?', pl: 'Jak się masz?', sv: 'Hur mår du?', id: 'Apa kabar?', uk: 'Як справи?' },
  'good morning': { ko: '좋은 아침이에요', zh: '早上好', ja: 'おはようございます', es: 'Buenos días', fr: 'Bonjour', de: 'Guten Morgen', pt: 'Bom dia', ru: 'Доброе утро', ar: 'صباح الخير', hi: 'सुप्रभात', it: 'Buongiorno', vi: 'Chào buổi sáng', th: 'สวัสดีตอนเช้า', tr: 'Günaydın', nl: 'Goedemorgen', pl: 'Dzień dobry', sv: 'God morgon', id: 'Selamat pagi', uk: 'Доброго ранку' },
  'i love you': { ko: '사랑해요', zh: '我爱你', ja: '愛してる', es: 'Te amo', fr: "Je t'aime", de: 'Ich liebe dich', pt: 'Eu te amo', ru: 'Я тебя люблю', ar: 'أحبك', hi: 'मैं तुमसे प्यार करता हूँ', it: 'Ti amo', vi: 'Tôi yêu bạn', th: 'ฉันรักคุณ', tr: 'Seni seviyorum', nl: 'Ik hou van je', pl: 'Kocham cię', sv: 'Jag älskar dig', id: 'Aku cinta kamu', uk: 'Я тебе кохаю' },
  'water': { ko: '물', zh: '水', ja: '水', es: 'Agua', fr: 'Eau', de: 'Wasser', pt: 'Água', ru: 'Вода', ar: 'ماء', hi: 'पानी', it: 'Acqua', vi: 'Nước', th: 'น้ำ', tr: 'Su', nl: 'Water', pl: 'Woda', sv: 'Vatten', id: 'Air', uk: 'Вода' },
  'food': { ko: '음식', zh: '食物', ja: '食べ物', es: 'Comida', fr: 'Nourriture', de: 'Essen', pt: 'Comida', ru: 'Еда', ar: 'طعام', hi: 'खाना', it: 'Cibo', vi: 'Thức ăn', th: 'อาหาร', tr: 'Yemek', nl: 'Eten', pl: 'Jedzenie', sv: 'Mat', id: 'Makanan', uk: 'Їжа' },
  'help': { ko: '도와주세요', zh: '帮助', ja: '助けて', es: 'Ayuda', fr: 'Aide', de: 'Hilfe', pt: 'Ajuda', ru: 'Помощь', ar: 'مساعدة', hi: 'मदद', it: 'Aiuto', vi: 'Giúp đỡ', th: 'ช่วยด้วย', tr: 'Yardım', nl: 'Help', pl: 'Pomoc', sv: 'Hjälp', id: 'Tolong', uk: 'Допомога' },
};

function translate(text: string, from: string, to: string): string {
  if (from === to) return text;
  const lower = text.toLowerCase().trim();

  // Check direct dictionary match
  if (from === 'en' && DICT[lower]?.[to]) return DICT[lower][to];

  // Reverse lookup: find English key from source language
  if (to === 'en') {
    for (const [eng, translations] of Object.entries(DICT)) {
      if (translations[from]?.toLowerCase() === lower) return eng.charAt(0).toUpperCase() + eng.slice(1);
    }
  }

  // Cross-language: source → English → target
  for (const [eng, translations] of Object.entries(DICT)) {
    if (translations[from]?.toLowerCase() === lower && translations[to]) return translations[to];
  }

  // Word-by-word fallback
  const words = lower.split(/\s+/);
  const translated = words.map(w => {
    if (from === 'en' && DICT[w]?.[to]) return DICT[w][to];
    for (const [eng, tr] of Object.entries(DICT)) {
      if (tr[from]?.toLowerCase() === w && from !== 'en') return to === 'en' ? eng : (tr[to] || w);
      if (eng === w && from === 'en') return tr[to] || w;
    }
    return w;
  });

  return translated.join(' ') + (translated.every((w, i) => w === words[i]) ? '\n\n⚠️ Some words not in offline dictionary. This translator works offline with common phrases.' : '');
}

export default function LanguageTranslator() {
  const [fromLang, setFromLang] = useState('en');
  const [toLang, setToLang] = useState('ko');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');

  const doTranslate = () => {
    if (!input.trim()) return;
    setOutput(translate(input, fromLang, toLang));
  };

  const swap = () => {
    setFromLang(toLang);
    setToLang(fromLang);
    setInput(output.split('\n')[0]);
    setOutput('');
  };

  const speak = (text: string, lang: string) => {
    const u = new SpeechSynthesisUtterance(text.split('\n')[0]);
    u.lang = lang;
    speechSynthesis.speak(u);
  };

  const fromL = LANGUAGES.find(l => l.code === fromLang)!;
  const toL = LANGUAGES.find(l => l.code === toLang)!;

  return (
    <div className="space-y-4">
      {/* Language selectors */}
      <div className="flex items-center gap-2">
        <select value={fromLang} onChange={e => setFromLang(e.target.value)}
          className="flex-1 bg-muted/30 border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary/50">
          {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.flag} {l.label}</option>)}
        </select>
        <button onClick={swap} className="p-2 rounded-lg bg-muted/50 hover:bg-muted transition shrink-0">
          <ArrowRightLeft className="w-4 h-4" />
        </button>
        <select value={toLang} onChange={e => setToLang(e.target.value)}
          className="flex-1 bg-muted/30 border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary/50">
          {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.flag} {l.label}</option>)}
        </select>
      </div>

      {/* Input */}
      <div className="relative">
        <textarea value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); doTranslate(); } }}
          className="w-full h-32 bg-muted/30 border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50 resize-none"
          placeholder={`Type in ${fromL.label}...`} />
        {input && (
          <button onClick={() => speak(input, fromLang)} className="absolute bottom-3 right-3 p-1.5 rounded-md hover:bg-muted transition">
            <Volume2 className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
        )}
      </div>

      <button onClick={doTranslate} disabled={!input.trim()}
        className="tool-btn w-full justify-center disabled:opacity-40">
        Translate to {toL.flag} {toL.label}
      </button>

      {/* Output */}
      {output && (
        <div className="relative bg-primary/5 border border-primary/20 rounded-xl px-4 py-3">
          <p className="text-sm whitespace-pre-wrap">{output}</p>
          <div className="flex gap-1 mt-2">
            <button onClick={() => navigator.clipboard.writeText(output.split('\n')[0])} className="p-1.5 rounded-md hover:bg-muted transition">
              <Copy className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
            <button onClick={() => speak(output.split('\n')[0], toLang)} className="p-1.5 rounded-md hover:bg-muted transition">
              <Volume2 className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
          </div>
        </div>
      )}

      {/* Quick phrases */}
      <div>
        <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Quick Phrases</h3>
        <div className="flex flex-wrap gap-1.5">
          {Object.keys(DICT).map(phrase => (
            <button key={phrase} onClick={() => { setInput(phrase); setOutput(translate(phrase, 'en', toLang)); setFromLang('en'); }}
              className="px-2.5 py-1 rounded-full bg-muted/40 text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition">
              {phrase}
            </button>
          ))}
        </div>
      </div>

      <p className="text-[10px] text-muted-foreground">
        Offline translator — works with common phrases in 20 languages. Uses your browser's speech synthesis for pronunciation.
      </p>
    </div>
  );
}
