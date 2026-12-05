import { useState } from 'react';

import { api } from '../api/index.js';
import Notice from './Notice.jsx';

export default function ChatBox() {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const add = (message) => setMessages((current) => [...current, message]);

  async function submit(event) {
    event.preventDefault();
    const message = text.trim();
    if (!message || loading) return;

    setError('');
    setLoading(true);
    try {
      const reply = await api.sendChat(message);
      add({ from: 'user', text: message });
      add({ from: 'bot', text: reply.answer, action: reply.action });
      setText('');
    } catch (failure) {
      // Teks tetap ada di kotak input supaya bisa dikirim ulang.
      setError(failure.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="text-lg font-semibold">Tanya Cinta Laundry</h2>
      <ul className="space-y-2" aria-live="polite">
        {messages.length === 0 && <li className="text-sm text-slate-500">Contoh: "berapa harga cuci setrika?"</li>}
        {messages.map((item, index) => (
          <li key={index} className={item.from === 'user' ? 'text-right' : ''}>
            <span className={`inline-block max-w-full break-words rounded-lg px-3 py-2 text-sm ${item.from === 'user' ? 'bg-sky-700 text-white' : 'bg-slate-100'}`}>
              {item.text}
            </span>
            {item.action === 'open_order_form' && (
              <a href="#form-pesanan" className="mt-1 block text-sm text-sky-700 underline">Buka form pesanan</a>
            )}
          </li>
        ))}
      </ul>
      {error && <Notice type="error">{error}</Notice>}
      <form onSubmit={submit} className="flex gap-2">
        <input
          aria-label="Pesan untuk chatbot"
          className="min-w-0 flex-1 rounded border border-slate-300 px-3 py-2"
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={500}
        />
        <button disabled={loading || !text.trim()} className="rounded bg-sky-700 px-4 py-2 font-medium text-white disabled:opacity-60">
          {loading ? 'Mengirim...' : 'Kirim'}
        </button>
      </form>
    </section>
  );
}
