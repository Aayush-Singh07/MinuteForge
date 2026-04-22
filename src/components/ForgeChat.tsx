import { useState, useRef, useEffect } from 'react';
import { Zap, X, Send } from 'lucide-react';
import { chatWithForge } from '../services/gemini';
import type { MeetingOutput } from '../types';

interface Props {
  output: MeetingOutput;
  meetingName: string;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const QUICK_CHIPS = [
  "Who owns what?",
  "Key decisions",
  "Draft follow-up email",
  "What's at risk?",
  "Unresolved items"
];

export function ForgeChat({ output, meetingName }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "👋 Hi! I've read the entire meeting. Ask me anything about it." }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen, isTyping]);

  const handleSend = async (text: string) => {
    if (!text.trim() || isTyping) return;
    
    const userMsg = text.trim();
    setInput('');
    const newHistory = [...messages, { role: 'user' as const, content: userMsg }];
    setMessages(newHistory);
    setIsTyping(true);

    try {
      const apiHistory = newHistory.slice(1);
      const responseText = await chatWithForge(output, meetingName, apiHistory.slice(0, -1), userMsg);
      
      setMessages([...newHistory, { role: 'assistant', content: responseText }]);
    } catch (error: any) {
      console.error(error);
      setMessages([...newHistory, { role: 'assistant', content: "Sorry, I ran into an error processing that request." }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      {!isOpen && (
        <button 
          className="forge-toggle-btn"
          onClick={() => setIsOpen(true)}
        >
          <Zap size={24} fill="currentColor" />
          <svg className="forge-circle-text" viewBox="0 0 100 100">
            <path
              id="circlePath"
              d="M 10, 50 a 40,40 0 1,1 80,0 a 40,40 0 1,1 -80,0"
              fill="none"
            />
            <text>
              <textPath href="#circlePath" startOffset="25%" textAnchor="middle" fill="currentColor">
                ASK FORGE
              </textPath>
            </text>
          </svg>
        </button>
      )}

      <div className={`forge-panel ${isOpen ? 'open' : ''}`}>
        <div className="forge-header">
          <div className="forge-header-title">
            <Zap size={18} fill="currentColor" className="forge-icon" />
            <div>
              <strong>FORGE</strong>
              <span>Ask me about this meeting</span>
            </div>
          </div>
          <button className="forge-close-btn" onClick={() => setIsOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <div className="forge-messages">
          {messages.map((msg, idx) => (
            <div key={idx} className={`forge-message-row ${msg.role}`}>
              <div className="forge-message-bubble">
                {msg.content}
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="forge-message-row assistant">
              <div className="forge-message-bubble typing">
                <span className="dot"></span><span className="dot"></span><span className="dot"></span>
              </div>
            </div>
          )}

          {messages.length === 1 && !isTyping && (
            <div className="forge-chips">
              {QUICK_CHIPS.map(chip => (
                <button key={chip} className="forge-chip" onClick={() => handleSend(chip)}>
                  {chip}
                </button>
              ))}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="forge-input-area">
          <input 
            type="text" 
            placeholder="Type your question..." 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend(input)}
          />
          <button className="forge-send-btn" onClick={() => handleSend(input)} disabled={!input.trim() || isTyping}>
            <Send size={18} />
          </button>
        </div>
      </div>
    </>
  );
}
