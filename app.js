// ==================== 配置 ====================
const CONFIG = {
  doubao: {
    name: '豆包',
    icon: '🌟',
    subtitle: '字节跳动 · 在线',
    baseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
    model: 'doubao-pro-32k',
    stream: true,
  },
  openai: {
    name: 'GPT-4o',
    icon: '🔵',
    subtitle: 'OpenAI · 在线',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o',
    stream: true,
  },
  claude: {
    name: 'Claude 3.5',
    icon: '🟠',
    subtitle: 'Anthropic · 在线',
    baseUrl: 'https://api.anthropic.com/v1',
    model: 'claude-3-5-sonnet-20241022',
    stream: true,
  },
  gemini: {
    name: 'Gemini 2.0',
    icon: '💎',
    subtitle: 'Google · 在线',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    model: 'gemini-2.0-flash',
    stream: true,
  },
};

// ==================== 状态 ====================
let currentModel = 'doubao';
let chatHistory = []; // [{role, content}]
let isLoading = false;
let abortController = null;

// ==================== DOM ====================
const $ = id => document.getElementById(id);
const modelBadge = $('modelBadge');
const modelTitle = $('modelTitle');
const modelSubtitle = $('modelSubtitle');
const chatMessages = $('chatMessages');
const welcomeScreen = $('welcomeScreen');
const inputArea = $('inputArea');
const userInput = $('userInput');
const sendBtn = $('sendBtn');
const charCount = $('charCount');
const clearBtn = $('clearBtn');
const settingsBtn = $('settingsBtn');
const settingsModal = $('settingsModal');
const closeSettings = $('closeSettings');
const saveSettings = $('saveSettings');
const clearAllKeys = $('clearAllKeys');
const sidebar = $('sidebar');
const sidebarToggle = $('sidebarToggle');
const toast = $('toast');

// ==================== 初始化 ====================
function init() {
  loadSettings();
  autoResizeTextarea();
  bindEvents();
  loadChatHistory();
  renderModelList();
}

// ==================== 事件绑定 ====================
function bindEvents() {
  // 发送
  sendBtn.addEventListener('click', sendMessage);
  userInput.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });
  userInput.addEventListener('input', () => {
    autoResizeTextarea();
    charCount.textContent = `${userInput.value.length} 字符`;
  });

  // 清空
  clearBtn.addEventListener('click', () => {
    if (chatHistory.length === 0) return;
    if (confirm('确定清空所有对话？')) {
      chatHistory = [];
      saveChatHistory();
      showChat();
      renderMessages();
      toastShow('对话已清空');
    }
  });

  // 设置
  settingsBtn.addEventListener('click', openSettings);
  closeSettings.addEventListener('click', closeSettingsModal);
  settingsModal.addEventListener('click', e => {
    if (e.target === settingsModal) closeSettingsModal();
  });
  saveSettings.addEventListener('click', saveAllSettings);
  clearAllKeys.addEventListener('click', clearAllApiKeys);

  // 侧边栏折叠
  sidebarToggle.addEventListener('click', toggleSidebar);

  // 模型选择
  $('modelList').addEventListener('click', e => {
    const item = e.target.closest('.model-item');
    if (!item) return;
    switchModel(item.dataset.model);
  });

  // 欢迎页卡片点击
  document.querySelectorAll('.feature-card').forEach(card => {
    card.addEventListener('click', () => {
      switchModel(card.dataset.model);
      welcomeScreen.style.display = 'none';
      chatMessages.style.display = 'flex';
    });
  });

  // 键盘快捷键
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeSettingsModal();
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      openSettings();
    }
  });
}

// ==================== 侧边栏 ====================
function toggleSidebar() {
  sidebar.classList.toggle('collapsed');
  sidebarToggle.textContent = sidebar.classList.contains('collapsed') ? '☰' : '✕';
}

// ==================== 文本框自适应 ====================
function autoResizeTextarea() {
  userInput.style.height = 'auto';
  userInput.style.height = Math.min(userInput.scrollHeight, 120) + 'px';
}

// ==================== 模型切换 ====================
function switchModel(modelId) {
  currentModel = modelId;
  const cfg = CONFIG[modelId];
  modelBadge.textContent = cfg.icon;
  modelTitle.textContent = cfg.name;
  modelSubtitle.textContent = cfg.subtitle;

  document.querySelectorAll('.model-item').forEach(item => {
    item.classList.toggle('active', item.dataset.model === modelId);
  });

  welcomeScreen.style.display = 'none';
  chatMessages.style.display = 'flex';
  userInput.focus();
}

// ==================== 发送消息 ====================
async function sendMessage() {
  const text = userInput.value.trim();
  if (!text || isLoading) return;

  const apiKey = localStorage.getItem(`api_key_${currentModel}`);
  if (!apiKey) {
    toastShow('请先在设置中配置 API Key', 'error');
    openSettings();
    return;
  }

  // 添加用户消息
  chatHistory.push({ role: 'user', content: text });
  userInput.value = '';
  autoResizeTextarea();
  charCount.textContent = '0 字符';

  showChat();
  renderMessages();
  scrollToBottom();

  isLoading = true;
  sendBtn.disabled = true;

  // 添加临时加载消息
  const loadingId = addLoadingMessage();

  try {
    const reply = await callAI(text, apiKey);
    removeLoadingMessage(loadingId);
    chatHistory.push({ role: 'assistant', content: reply });
    renderMessages();
    scrollToBottom();
  } catch (err) {
    removeLoadingMessage(loadingId);
    chatHistory.push({ role: 'error', content: `出错了：${err.message}` });
    renderMessages();
    scrollToBottom();
  } finally {
    isLoading = false;
    sendBtn.disabled = false;
    saveChatHistory();
  }
}

// ==================== 调用 AI API ====================
async function callAI(userMessage, apiKey) {
  const cfg = CONFIG[currentModel];
  abortController = new AbortController();

  if (currentModel === 'doubao') {
    return await callDoubao(userMessage, apiKey, cfg);
  } else if (currentModel === 'openai') {
    return await callOpenAI(userMessage, apiKey, cfg);
  } else if (currentModel === 'claude') {
    return await callClaude(userMessage, apiKey, cfg);
  } else if (currentModel === 'gemini') {
    return await callGemini(userMessage, apiKey, cfg);
  }
}

// 豆包 API
async function callDoubao(message, apiKey, cfg) {
  const systemPrompt = '你是一个智能助手，名叫 xiaoyu，请用中文回答问题，友善、专业、简洁。';

  const res = await fetch(`${cfg.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: cfg.model,
      messages: [
        { role: 'system', content: systemPrompt },
        ...chatHistory.slice(0, -1),
        { role: 'user', content: message },
      ],
      stream: false,
    }),
    signal: abortController.signal,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `请求失败 (${res.status})`);
  }

  const data = await res.json();
  return data.choices[0].message.content;
}

// OpenAI API
async function callOpenAI(message, apiKey, cfg) {
  const res = await fetch(`${cfg.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: cfg.model,
      messages: [
        { role: 'system', content: '你是一个智能助手，名叫 xiaoyu，请用中文回答问题。' },
        ...chatHistory.slice(0, -1),
        { role: 'user', content: message },
      ],
    }),
    signal: abortController.signal,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `请求失败 (${res.status})`);
  }

  const data = await res.json();
  return data.choices[0].message.content;
}

// Claude API
async function callClaude(message, apiKey, cfg) {
  const res = await fetch(`${cfg.baseUrl}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: cfg.model,
      max_tokens: 4096,
      messages: [
        ...chatHistory.slice(0, -1).map(m => ({ role: m.role, content: m.content })),
        { role: 'user', content: message },
      ],
      system: '你是一个智能助手，名叫 xiaoyu，请用中文回答问题。',
    }),
    signal: abortController.signal,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.error?.message || err.error?.message || `请求失败 (${res.status})`);
  }

  const data = await res.json();
  return data.content[0].text;
}

// Gemini API
async function callGemini(message, apiKey, cfg) {
  const url = `${cfg.baseUrl}/models/${cfg.model}:generateContent?key=${apiKey}`;

  const history = chatHistory.slice(0, -1).map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        ...history,
        { role: 'user', parts: [{ text: message }] },
      ],
      systemInstruction: { parts: [{ text: '你是一个智能助手，名叫 xiaoyu，请用中文回答问题。' }] },
    }),
    signal: abortController.signal,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `请求失败 (${res.status})`);
  }

  const data = await res.json();
  return data.candidates[0].content.parts[0].text;
}

// ==================== 渲染消息 ====================
function renderMessages() {
  chatMessages.innerHTML = '';

  chatHistory.forEach((msg, i) => {
    const div = document.createElement('div');
    div.className = `message ${msg.role === 'user' ? 'user' : msg.role === 'error' ? 'error' : 'assistant'}`;

    const avatar = msg.role === 'user' ? '😀' : CONFIG[currentModel].icon;
    const content = msg.role === 'error'
      ? msg.content
      : escapeHtml(msg.content);

    div.innerHTML = `
      <div class="message-avatar">${avatar}</div>
      <div class="message-content">${content}</div>
    `;
    chatMessages.appendChild(div);
  });
}

function addLoadingMessage() {
  const id = 'loading-' + Date.now();
  const div = document.createElement('div');
  div.className = 'message assistant typing';
  div.id = id;
  div.innerHTML = `
    <div class="message-avatar">${CONFIG[currentModel].icon}</div>
    <div class="message-content"><div class="loading-dots"><span></span><span></span><span></span></div></div>
  `;
  chatMessages.appendChild(div);
  scrollToBottom();
  return id;
}

function removeLoadingMessage(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

function showChat() {
  if (chatHistory.length > 0) {
    welcomeScreen.style.display = 'none';
    chatMessages.style.display = 'flex';
  }
}

function scrollToBottom() {
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// ==================== 设置面板 ====================
function openSettings() {
  loadSettingsToUI();
  settingsModal.classList.add('show');
}

function closeSettingsModal() {
  settingsModal.classList.remove('show');
}

function loadSettingsToUI() {
  ['doubao', 'openai', 'claude', 'gemini'].forEach(model => {
    const key = localStorage.getItem(`api_key_${model}`);
    const url = localStorage.getItem(`api_url_${model}`);
    const statusEl = $('status-' + model);
    const keyEl = $('key-' + model);
    const urlEl = $('url-' + model);

    if (keyEl) keyEl.value = key || '';
    if (urlEl) urlEl.value = url || '';
    if (statusEl) {
      statusEl.textContent = key ? '已配置 ✓' : '未配置';
      statusEl.className = `api-status${key ? ' configured' : ''}`;
    }
  });
}

function saveAllSettings() {
  ['doubao', 'openai', 'claude', 'gemini'].forEach(model => {
    const keyEl = $('key-' + model);
    const urlEl = $('url-' + model);
    if (keyEl) localStorage.setItem(`api_key_${model}`, keyEl.value.trim());
    if (urlEl) localStorage.setItem(`api_url_${model}`, urlEl.value.trim());
    // 更新 Base URL 配置
    if (urlEl && urlEl.value.trim()) {
      CONFIG[model].baseUrl = urlEl.value.trim();
    }
  });
  closeSettingsModal();
  toastShow('设置已保存 ✓', 'success');
}

function clearAllApiKeys() {
  if (!confirm('确定清空所有 API Key？')) return;
  ['doubao', 'openai', 'claude', 'gemini'].forEach(model => {
    localStorage.removeItem(`api_key_${model}`);
    localStorage.removeItem(`api_url_${model}`);
  });
  loadSettingsToUI();
  toastShow('已清空所有 Key');
}

// ==================== 设置存储 ====================
function loadSettings() {
  // 从 localStorage 读取已保存的 URL
  ['doubao', 'openai', 'claude', 'gemini'].forEach(model => {
    const savedUrl = localStorage.getItem(`api_url_${model}`);
    if (savedUrl) CONFIG[model].baseUrl = savedUrl;
  });
}

// ==================== 聊天记录 ====================
function saveChatHistory() {
  localStorage.setItem('xiaoyu_history', JSON.stringify(chatHistory));
}

function loadChatHistory() {
  try {
    const saved = localStorage.getItem('xiaoyu_history');
    if (saved) {
      chatHistory = JSON.parse(saved);
      if (chatHistory.length > 0) {
        showChat();
        renderMessages();
      }
    }
  } catch (e) {
    chatHistory = [];
  }
}

// ==================== 模型列表 ====================
function renderModelList() {
  const list = $('modelList');
  list.innerHTML = '';
  Object.entries(CONFIG).forEach(([id, cfg]) => {
    const btn = document.createElement('button');
    btn.className = `model-item${id === currentModel ? ' active' : ''}`;
    btn.dataset.model = id;
    btn.innerHTML = `
      <span class="model-icon">${cfg.icon}</span>
      <span class="model-name">${cfg.name}</span>
      <span class="model-provider">${cfg.subtitle.split('·')[0].trim()}</span>
    `;
    list.appendChild(btn);
  });
}

// ==================== Toast 通知 ====================
function toastShow(text, type = '') {
  toast.textContent = text;
  toast.className = `toast show ${type}`;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

// ==================== 工具函数 ====================
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ==================== 启动 ====================
init();
