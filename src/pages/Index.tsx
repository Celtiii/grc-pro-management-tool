import { useState, useEffect } from 'react';

const localizedMessages = {
  en: {
    greeting: "Hello!",
    subtitle: "We're just getting started. Your app will be ready soon!",
    description: "Follow along in the chat as we write code to replace this screen..."
  },
  ja: {
    greeting: "こんにちは！",
    subtitle: "まだ始まったばかりです。アプリはもうすぐ準備完了です！",
    description: "この画面を置き換えるコードをチャットで書くのを見てください..."
  },
  sv: {
    greeting: "Hej!",
    subtitle: "Vi har precis börjat. Din app kommer snart att vara klar!",
    description: "Följ med i chatten medan vi skriver kod för att ersätta den här skärmen..."
  }
};

const Index = () => {
  const [messages, setMessages] = useState(localizedMessages.en);

  useEffect(() => {
    // Detect browser language
    const browserLang = navigator.language || navigator.languages?.[0];
    const langCode = browserLang.split('-')[0]; // Get primary language code
    
    // Set localized messages based on browser language
    if (langCode in localizedMessages) {
      setMessages(localizedMessages[langCode as keyof typeof localizedMessages]);
    } else {
      setMessages(localizedMessages.en); // Fallback to English
    }
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="text-center p-8 rounded-2xl bg-white/80 backdrop-blur-sm shadow-xl border border-white/20">
        <div className="text-8xl mb-6 animate-pulse">
          👋
        </div>
        <h1 className="text-6xl font-bold text-gray-800 mb-8">
          {messages.greeting}
        </h1>
        <p className="text-xl text-gray-600 mb-4">
          {messages.subtitle}
        </p>
        <p className="text-base text-gray-500">
          {messages.description}
        </p>
      </div>
    </div>
  );
};

export default Index;