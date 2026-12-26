const express = require('express');
const router = express.Router();

router.get('/chatbot', (req, res) => {
  res.type('html').send(`<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>WarungSync AI Assistant — Chatbot UMKM</title>
  <style>
    :root {
      --bg: #f1f5f9;
      --surface: #ffffff;
      --primary: #0f3d5e;
      --primary-hover: #14537d;
      --accent: #0ea5e9;
      --text: #0f172a;
      --muted: #64748b;
      --border: #e2e8f0;
      --user-bg: #0f3d5e;
      --bot-bg: #f8fafc;
      --ok: #10b981;
      --warn: #f59e0b;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    header {
      background: var(--primary);
      color: #fff;
      padding: 14px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
      box-shadow: 0 2px 8px rgba(15, 61, 94, 0.15);
    }
    .brand { display: flex; flex-direction: column; }
    .brand h1 { font-size: 1.15rem; font-weight: 700; }
    .brand span { font-size: 0.8rem; color: #cbd5e1; }
    .header-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .status-pill {
      font-size: 0.75rem;
      padding: 4px 10px;
      border-radius: 999px;
      background: rgba(255,255,255,0.14);
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--ok); }
    .nav-link {
      color: #fff;
      text-decoration: none;
      font-size: 0.82rem;
      padding: 6px 12px;
      border-radius: 6px;
      background: rgba(255,255,255,0.14);
      transition: background 0.2s;
    }
    .nav-link:hover { background: rgba(255,255,255,0.24); }
    main {
      flex: 1;
      max-width: 960px;
      width: 100%;
      margin: 18px auto;
      padding: 0 14px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 10px;
    }
    .stat-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 12px 14px;
    }
    .stat-label { font-size: 0.75rem; color: var(--muted); }
    .stat-value { font-size: 1.3rem; font-weight: 700; margin-top: 2px; color: var(--primary); }
    .stat-value.warn { color: #d97706; }
    .chat-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      display: flex;
      flex-direction: column;
      height: 62vh;
      min-height: 420px;
      overflow: hidden;
      box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05);
    }
    .quick-prompts {
      padding: 10px 14px;
      border-bottom: 1px solid var(--border);
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      background: #f8fafc;
    }
    .chip {
      border: 1px solid var(--border);
      background: #fff;
      color: var(--text);
      font-size: 0.78rem;
      padding: 6px 11px;
      border-radius: 999px;
      cursor: pointer;
      transition: all 0.15s;
    }
    .chip:hover { border-color: var(--accent); color: var(--primary); background: #f0f9ff; }
    .messages {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .msg {
      max-width: 82%;
      padding: 11px 14px;
      border-radius: 12px;
      font-size: 0.92rem;
      line-height: 1.5;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .msg.user {
      align-self: flex-end;
      background: var(--user-bg);
      color: #fff;
      border-bottom-right-radius: 3px;
    }
    .msg.bot {
      align-self: flex-start;
      background: var(--bot-bg);
      border: 1px solid var(--border);
      border-bottom-left-radius: 3px;
    }
    .msg-meta {
      font-size: 0.72rem;
      color: var(--muted);
      margin-top: 6px;
      display: flex;
      gap: 8px;
      align-items: center;
    }
    .badge {
      padding: 2px 7px;
      border-radius: 999px;
      font-weight: 600;
      font-size: 0.68rem;
      background: #e0f2fe;
      color: #0369a1;
    }
    .badge.fallback { background: #fef3c7; color: #b45309; }
    .loading-row {
      display: none;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      font-size: 0.82rem;
      color: var(--muted);
      border-top: 1px solid var(--border);
      background: #f8fafc;
    }
    .loading-row.active { display: flex; }
    .spinner {
      width: 14px; height: 14px;
      border: 2px solid #cbd5e1;
      border-top-color: var(--primary);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    form.input-bar {
      display: flex;
      gap: 8px;
      padding: 12px;
      border-top: 1px solid var(--border);
      background: #fff;
    }
    input[type="text"] {
      flex: 1;
      padding: 10px 13px;
      border: 1px solid var(--border);
      border-radius: 8px;
      font-size: 0.92rem;
      outline: none;
    }
    input[type="text"]:focus { border-color: var(--accent); }
    button.btn-send {
      background: var(--primary);
      color: #fff;
      border: none;
      padding: 0 18px;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.15s;
    }
    button.btn-send:hover { background: var(--primary-hover); }
    button.btn-send:disabled { opacity: 0.6; cursor: not-allowed; }
    button.btn-clear {
      background: transparent;
      border: 1px solid var(--border);
      color: var(--muted);
      padding: 0 12px;
      border-radius: 8px;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <header>
    <div class="brand">
      <h1>WarungSync AI Assistant</h1>
      <span>Asisten Stok, Supplier &amp; Transaksi UMKM (Terhubung PostgreSQL + Gemini AI)</span>
    </div>
    <div class="header-actions">
      <div class="status-pill"><span class="dot" id="apiDot"></span> <span id="apiStatusText">Memeriksa API...</span></div>
      <a class="nav-link" href="/api-docs" target="_blank">Swagger /api-docs</a>
    </div>
  </header>

  <main>
    <section class="stats-grid" aria-label="Ringkasan Inventaris">
      <div class="stat-card"><div class="stat-label">Total Produk</div><div class="stat-value" id="statProducts">-</div></div>
      <div class="stat-card"><div class="stat-label">Stok Menipis</div><div class="stat-value warn" id="statLowStock">-</div></div>
      <div class="stat-card"><div class="stat-label">Kategori</div><div class="stat-value" id="statCategories">-</div></div>
      <div class="stat-card"><div class="stat-label">Supplier</div><div class="stat-value" id="statSuppliers">-</div></div>
      <div class="stat-card"><div class="stat-label">Total Transaksi</div><div class="stat-value" id="statTransactions">-</div></div>
    </section>

    <section class="chat-card">
      <div class="quick-prompts">
        <button type="button" class="chip" data-q="Produk apa saja yang stoknya menipis dan perlu segera restock?">Stok menipis</button>
        <button type="button" class="chip" data-q="Berikan rekomendasi prioritas restock beserta supplier-nya">Rekomendasi restock</button>
        <button type="button" class="chip" data-q="Bagaimana ringkasan transaksi masuk dan keluar terbaru?">Ringkasan transaksi</button>
        <button type="button" class="chip" data-q="Tampilkan daftar kategori dan supplier yang terdaftar">Kategori &amp; Supplier</button>
      </div>

      <div class="messages" id="messages">
        <div class="msg bot">Halo! Saya Asisten AI WarungSync. Tanyakan apa saja tentang stok barang, produk menipis, supplier, atau ringkasan transaksi warung Anda.</div>
      </div>

      <div class="loading-row" id="loadingRow">
        <div class="spinner"></div>
        <span>Sedang menganalisis data WarungSync...</span>
      </div>

      <form class="input-bar" id="chatForm">
        <input type="text" id="messageInput" placeholder="Ketik pertanyaan seputar stok, supplier, atau transaksi..." autocomplete="off" required />
        <button type="button" class="btn-clear" id="clearBtn">Reset</button>
        <button type="submit" class="btn-send" id="sendBtn">Kirim</button>
      </form>
    </section>
  </main>

  <script>
    const messagesEl = document.getElementById('messages');
    const loadingRow = document.getElementById('loadingRow');
    const chatForm = document.getElementById('chatForm');
    const messageInput = document.getElementById('messageInput');
    const sendBtn = document.getElementById('sendBtn');
    const clearBtn = document.getElementById('clearBtn');
    const apiStatusText = document.getElementById('apiStatusText');
    const apiDot = document.getElementById('apiDot');

    const chatHistory = [];

    function escapeHtml(str) {
      return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function formatSimpleMarkdown(text) {
      return escapeHtml(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    }

    function appendMessage(role, text, meta) {
      const div = document.createElement('div');
      div.className = 'msg ' + (role === 'user' ? 'user' : 'bot');
      div.innerHTML = formatSimpleMarkdown(text);

      if (meta) {
        const metaEl = document.createElement('div');
        metaEl.className = 'msg-meta';
        const isFallback = meta.provider !== 'gemini';
        metaEl.innerHTML = '<span class="badge ' + (isFallback ? 'fallback' : '') + '">' +
          escapeHtml(meta.provider.toUpperCase()) + (meta.model ? ' · ' + escapeHtml(meta.model) : '') +
          '</span><span>' + escapeHtml(meta.api_status || '') + '</span>';
        div.appendChild(metaEl);
      }

      messagesEl.appendChild(div);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    async function loadSummary() {
      try {
        const res = await fetch('/api/chatbot/summary');
        const json = await res.json();
        if (res.ok && json.success && json.data && json.data.counts) {
          const c = json.data.counts;
          document.getElementById('statProducts').textContent = c.products;
          document.getElementById('statLowStock').textContent = c.low_stock;
          document.getElementById('statCategories').textContent = c.categories;
          document.getElementById('statSuppliers').textContent = c.suppliers;
          document.getElementById('statTransactions').textContent = c.transactions;
          apiStatusText.textContent = 'API & Database Terhubung';
          apiDot.style.background = '#10b981';
        } else {
          apiStatusText.textContent = 'Database belum siap';
          apiDot.style.background = '#f59e0b';
        }
      } catch (e) {
        apiStatusText.textContent = 'Gagal terhubung ke API';
        apiDot.style.background = '#ef4444';
      }
    }

    async function sendQuestion(text) {
      const trimmed = text.trim();
      if (!trimmed) return;

      appendMessage('user', trimmed);
      messageInput.value = '';
      sendBtn.disabled = true;
      loadingRow.classList.add('active');

      try {
        const res = await fetch('/api/chatbot/ask', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: trimmed, history: chatHistory })
        });
        const json = await res.json();
        if (res.ok && json.success) {
          const data = json.data;
          appendMessage('bot', data.reply, {
            provider: data.provider,
            model: data.model,
            api_status: data.api_status
          });
          chatHistory.push({ role: 'user', content: trimmed });
          chatHistory.push({ role: 'assistant', content: data.reply });
        } else {
          appendMessage('bot', 'Error: ' + (json.message || 'Gagal memproses permintaan'));
        }
      } catch (err) {
        appendMessage('bot', 'Error koneksi ke server: ' + err.message);
      } finally {
        sendBtn.disabled = false;
        loadingRow.classList.remove('active');
        messageInput.focus();
      }
    }

    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      sendQuestion(messageInput.value);
    });

    document.querySelectorAll('.chip').forEach((btn) => {
      btn.addEventListener('click', () => sendQuestion(btn.getAttribute('data-q')));
    });

    clearBtn.addEventListener('click', () => {
      chatHistory.length = 0;
      messagesEl.innerHTML = '<div class="msg bot">Percakapan direset. Silakan ajukan pertanyaan baru seputar stok, supplier, atau transaksi WarungSync.</div>';
    });

    loadSummary();
  </script>
</body>
</html>`);
});

module.exports = router;
