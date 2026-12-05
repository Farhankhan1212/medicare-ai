import React, { useEffect, useRef, useState } from 'react';
import './Chatbot.css';

import { getBaseUrl } from '../../helpers/config/envConfig';

// POST {REACT_APP_API_BASE_URL}/chatbot  ->  { data: { reply } }  (Google Gemini on the backend)
const CHAT_URL = `${getBaseUrl()}/chatbot`;
const GREETING = 'Namaste! 👋 Main MediBot hun. Appointment booking, doctor search ya general health info mein madad kar sakta hun. Kya poochna hai?';
const SUGGESTIONS = ['Appointment kaise book karun?', 'Doctor kaise dhundhun?', 'Appointment track karna hai'];

const Chatbot = () => {
    const [open, setOpen] = useState(false);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [messages, setMessages] = useState([{ role: 'assistant', content: GREETING }]);
    const endRef = useRef(null);

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, loading, open]);

    const send = async (text) => {
        const content = (text ?? input).trim();
        if (!content || loading) return;
        const next = [...messages, { role: 'user', content }];
        setMessages(next);
        setInput('');
        setLoading(true);
        try {
            const res = await fetch(CHAT_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                // the greeting is UI-only, so it is not sent as history
                body: JSON.stringify({
                    message: content,
                    history: messages.slice(1).map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', content: m.content })),
                }),
            });
            const data = await res.json().catch(() => ({}));
            const reply = res.ok
                ? (data?.data?.reply || data?.reply || 'Sorry, I could not answer that.')
                : (data?.message || data?.error || 'Kuch gadbad ho gayi, dobara try karein.');
            setMessages((m) => [...m, { role: 'assistant', content: reply }]);
        } catch (e) {
            setMessages((m) => [...m, { role: 'assistant', content: 'Network error. Please try again.' }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="medibot">
            {open && (
                <div className="medibot-panel" role="dialog" aria-label="MediBot chat">
                    <div className="medibot-head">
                        <div className="medibot-title"><span className="medibot-dot" /> MediBot <small>AI Health Assistant</small></div>
                        <button className="medibot-close" onClick={() => setOpen(false)} aria-label="Close chat">×</button>
                    </div>
                    <div className="medibot-body">
                        {messages.map((m, i) => (
                            <div key={i} className={`medibot-msg ${m.role}`}>{m.content}</div>
                        ))}
                        {messages.length === 1 && (
                            <div className="medibot-suggest">
                                {SUGGESTIONS.map((s) => (
                                    <button key={s} onClick={() => send(s)}>{s}</button>
                                ))}
                            </div>
                        )}
                        {loading && <div className="medibot-msg assistant medibot-typing"><span /><span /><span /></div>}
                        <div ref={endRef} />
                    </div>
                    <form className="medibot-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
                        <input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Apna sawal likhein..."
                            maxLength={500}
                            aria-label="Message"
                        />
                        <button type="submit" disabled={loading || !input.trim()}>Send</button>
                    </form>
                    <div className="medibot-note">AI doctor nahi hai. Emergency mein turant local emergency number par call karein.</div>
                </div>
            )}
            <button className="medibot-fab" onClick={() => setOpen((o) => !o)} aria-label="Open chat">
                {open ? '×' : '💬'}
            </button>
        </div>
    );
};

export default Chatbot;
