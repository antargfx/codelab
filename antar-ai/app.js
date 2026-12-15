import * as webllm from "https://esm.run/@mlc-ai/web-llm";

// DOM Elements
const sidebar = document.getElementById("sidebar");
const sidebarBackdrop = document.getElementById("sidebarBackdrop");
const openSidebarBtn = document.getElementById("openSidebarBtn");
const closeSidebarBtn = document.getElementById("closeSidebarBtn");
const newChatBtn = document.getElementById("newChatBtn");
const modelSelect = document.getElementById("modelSelect");
const loadModelBtn = document.getElementById("loadModelBtn");
const progressWrap = document.getElementById("progressWrap");
const progressBarFill = document.getElementById("progressBarFill");
const progressText = document.getElementById("progressText");
const thinkingToggle = document.getElementById("thinkingToggle");
const tempSlider = document.getElementById("tempSlider");
const tempValue = document.getElementById("tempValue");
const systemPromptInput = document.getElementById("systemPromptInput");
const chatHistoryList = document.getElementById("chatHistoryList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
const themeToggleBtn = document.getElementById("themeToggleBtn");
const clearCacheBtn = document.getElementById("clearCacheBtn");

const statusDot = document.getElementById("statusDot");
const modelStatusText = document.getElementById("modelStatusText");
const networkStatusPill = document.getElementById("networkStatusPill");
const speedPill = document.getElementById("speedPill");
const speedText = document.getElementById("speedText");
const webgpuWarning = document.getElementById("webgpuWarning");

const chatContainer = document.getElementById("chatContainer");
const welcomeScreen = document.getElementById("welcomeScreen");
const messagesList = document.getElementById("messagesList");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const stopBtn = document.getElementById("stopBtn");

// App State
let engine = null;
let loadedModelId = null;
let isLoadingModel = false;
let isGenerating = false;

const STORAGE_KEY_CHATS = "qwen3_offline_chats_v1";
const STORAGE_KEY_THEME = "qwen3_offline_theme_v1";

let chats = loadChatsFromStorage();
let activeChatId = null;

// Register Service Worker for offline PWA capability on GitHub Pages
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((err) => {
      console.warn("Service Worker registration skipped:", err);
    });
  });
}

// Check WebGPU availability
if (!("gpu" in navigator)) {
  webgpuWarning.classList.remove("hidden");
}

// Initialize Theme
if (localStorage.getItem(STORAGE_KEY_THEME) === "dark") {
  document.body.classList.add("dark");
  updateThemeButton();
}

function updateThemeButton() {
  const isDark = document.body.classList.contains("dark");
  themeToggleBtn.innerHTML = isDark
    ? '<i class="fa-solid fa-sun"></i> <span>Light Mode</span>'
    : '<i class="fa-solid fa-moon"></i> <span>Dark Mode</span>';
}

// Network Status Indicator
function updateNetworkStatus() {
  if (navigator.onLine) {
    networkStatusPill.classList.remove("offline");
    networkStatusPill.innerHTML = '<i class="fa-solid fa-wifi"></i> <span>Online</span>';
  } else {
    networkStatusPill.classList.add("offline");
    networkStatusPill.innerHTML = '<i class="fa-solid fa-plane"></i> <span>Offline Mode</span>';
  }
}
window.addEventListener("online", updateNetworkStatus);
window.addEventListener("offline", updateNetworkStatus);
updateNetworkStatus();

// Status Pill Helper
function setModelStatus(state, text) {
  statusDot.className = `status-dot ${state}`;
  modelStatusText.textContent = text;
}

// Sidebar Mobile Controls
function openSidebar() {
  sidebar.classList.add("open");
  sidebarBackdrop.classList.remove("hidden");
}
function closeSidebar() {
  sidebar.classList.remove("open");
  sidebarBackdrop.classList.add("hidden");
}
openSidebarBtn.addEventListener("click", openSidebar);
closeSidebarBtn.addEventListener("click", closeSidebar);
sidebarBackdrop.addEventListener("click", closeSidebar);

// Settings Listeners
tempSlider.addEventListener("input", () => {
  tempValue.textContent = tempSlider.value;
});

themeToggleBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem(STORAGE_KEY_THEME, document.body.classList.contains("dark") ? "dark" : "light");
  updateThemeButton();
});

// Clear Browser Cache (Model Weights + SW Cache)
clearCacheBtn.addEventListener("click", async () => {
  const ok = confirm("Delete cached Qwen 3 model weights from browser storage? You will need internet to re-download the model.");
  if (!ok) return;
  try {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => caches.delete(k)));
    if (engine) {
      await engine.unload();
      engine = null;
      loadedModelId = null;
    }
    setModelStatus("idle", "Cache cleared");
    progressWrap.classList.add("hidden");
    alert("Browser model cache cleared.");
  } catch (err) {
    alert("Could not clear cache: " + err.message);
  }
});

// Load & Cache Model via WebLLM
async function loadModel() {
  if (isLoadingModel) return;
  if (!("gpu" in navigator)) {
    alert("WebGPU is required to run Qwen 3 in this browser. Please open in Chrome 113+, Edge 113+, or Safari 18+.");
    return;
  }

  const selectedModel = modelSelect.value;
  isLoadingModel = true;
  loadModelBtn.disabled = true;
  modelSelect.disabled = true;
  progressWrap.classList.remove("hidden");
  progressBarFill.style.width = "2%";
  progressText.textContent = `Preparing ${selectedModel}...`;
  setModelStatus("loading", "Loading model...");

  try {
    const initProgressCallback = (report) => {
      const pct = Math.min(100, Math.round((report.progress || 0) * 100));
      progressBarFill.style.width = `${pct}%`;
      progressText.textContent = report.text || `Loading... ${pct}%`;
    };

    if (engine && loadedModelId === selectedModel) {
      setModelStatus("ready", `${selectedModel.replace("-MLC", "")} Ready`);
    } else {
      if (engine) {
        await engine.unload();
      }
      engine = await webllm.CreateMLCEngine(selectedModel, {
        initProgressCallback
      });
      loadedModelId = selectedModel;
      progressBarFill.style.width = "100%";
      progressText.textContent = "Cached in browser! Ready for offline use.";
      setModelStatus("ready", `${selectedModel.replace("-MLC", "")} Ready`);
    }
  } catch (err) {
    console.error("Model load error:", err);
    setModelStatus("error", "Load failed");
    progressText.textContent = `Error: ${err.message || err}`;
    if (selectedModel === "Qwen3-1.7B-q4f16_1-MLC") {
      progressText.textContent += " — Try switching to q4f32 (Fallback) if your GPU lacks shader-f16.";
    }
  } finally {
    isLoadingModel = false;
    loadModelBtn.disabled = false;
    modelSelect.disabled = false;
  }
}

loadModelBtn.addEventListener("click", loadModel);

// Chat Storage Helpers
function loadChatsFromStorage() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY_CHATS) || "[]");
  } catch {
    return [];
  }
}

function saveChatsToStorage() {
  localStorage.setItem(STORAGE_KEY_CHATS, JSON.stringify(chats));
}

function getActiveChat() {
  return chats.find((c) => c.id === activeChatId) || null;
}

function createNewChat() {
  activeChatId = null;
  messagesList.innerHTML = "";
  welcomeScreen.classList.remove("hidden");
  speedPill.classList.add("hidden");
  renderHistoryList();
  closeSidebar();
  userInput.focus();
}

newChatBtn.addEventListener("click", createNewChat);

clearHistoryBtn.addEventListener("click", () => {
  if (!chats.length) return;
  if (!confirm("Delete all saved chat conversations?")) return;
  chats = [];
  saveChatsToStorage();
  createNewChat();
});

function renderHistoryList() {
  chatHistoryList.innerHTML = "";
  if (!chats.length) {
    chatHistoryList.innerHTML = '<div style="font-size:12px;color:var(--text-secondary);padding:6px;">No saved chats yet.</div>';
    return;
  }

  chats.forEach((chat) => {
    const item = document.createElement("div");
    item.className = `history-item ${chat.id === activeChatId ? "active" : ""}`;

    const titleSpan = document.createElement("span");
    titleSpan.className = "history-title";
    titleSpan.textContent = chat.title || "New Chat";

    const delBtn = document.createElement("button");
    delBtn.className = "history-delete";
    delBtn.innerHTML = '<i class="fa-solid fa-xmark"></i>';
    delBtn.title = "Delete chat";
    delBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      chats = chats.filter((c) => c.id !== chat.id);
      saveChatsToStorage();
      if (activeChatId === chat.id) {
        createNewChat();
      } else {
        renderHistoryList();
      }
    });

    item.appendChild(titleSpan);
    item.appendChild(delBtn);
    item.addEventListener("click", () => {
      activeChatId = chat.id;
      renderActiveChat();
      renderHistoryList();
      closeSidebar();
    });

    chatHistoryList.appendChild(item);
  });
}

function renderActiveChat() {
  const chat = getActiveChat();
  messagesList.innerHTML = "";
  if (!chat || !chat.messages.length) {
    welcomeScreen.classList.remove("hidden");
    return;
  }
  welcomeScreen.classList.add("hidden");
  chat.messages.forEach((msg) => appendMessageElement(msg.role, msg.content));
  scrollToBottom();
}

// Lightweight Vanilla Markdown + Qwen3 <think> Parser
function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderMarkdown(text) {
  const codeBlocks = [];
  let safe = text.replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) => {
    const id = codeBlocks.length;
    codeBlocks.push({ lang: lang || "code", code });
    return `@@CODEBLOCK_${id}@@`;
  });

  safe = escapeHtml(safe);

  // Headings
  safe = safe.replace(/^### (.*$)/gm, "<h3>$1</h3>");
  safe = safe.replace(/^## (.*$)/gm, "<h2>$1</h2>");
  safe = safe.replace(/^# (.*$)/gm, "<h1>$1</h1>");

  // Bold & Italic & Inline Code
  safe = safe.replace(/`([^`]+)`/g, "<code>$1</code>");
  safe = safe.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  safe = safe.replace(/\*([^*]+)\*/g, "<em>$1</em>");

  // Unordered lists
  safe = safe.replace(/(?:^|\n)[*-] (.+)/g, (m) => {
    const items = m.trim().split("\n").map((line) => `<li>${line.replace(/^[*-] /, "")}</li>`).join("");
    return `\n<ul>${items}</ul>`;
  });

  // Paragraphs / line breaks
  const paragraphs = safe.split(/\n{2,}/).map((p) => {
    const trimmed = p.trim();
    if (!trimmed) return "";
    if (/^<(h[1-3]|ul|ol|@@CODEBLOCK)/.test(trimmed)) return trimmed;
    return `<p>${trimmed.replace(/\n/g, "<br />")}</p>`;
  });

  let html = paragraphs.join("\n");

  // Restore fenced code blocks
  html = html.replace(/@@CODEBLOCK_(\d+)@@/g, (_, idx) => {
    const block = codeBlocks[Number(idx)];
    const escapedCode = escapeHtml(block.code.trimEnd());
    return `
      <div class="code-block-wrap">
        <div class="code-block-header">
          <span>${escapeHtml(block.lang)}</span>
          <button class="copy-code-btn" data-code="${encodeURIComponent(block.code.trimEnd())}">
            <i class="fa-regular fa-copy"></i> Copy
          </button>
        </div>
        <pre><code>${escapedCode}</code></pre>
      </div>
    `;
  });

  return html;
}

function renderAssistantContent(rawText) {
  let thinkText = "";
  let mainText = rawText;

  const fullThinkMatch = rawText.match(/<think>([\s\S]*?)<\/think>/);
  if (fullThinkMatch) {
    thinkText = fullThinkMatch[1].trim();
    mainText = rawText.replace(/<think>[\s\S]*?<\/think>/, "").trim();
  } else if (rawText.includes("<think>")) {
    // Still streaming inside <think>
    const parts = rawText.split("<think>");
    thinkText = (parts[1] || "").trim();
    mainText = "";
  }

  let html = "";
  if (thinkText) {
    const isThinkingActive = rawText.includes("<think>") && !rawText.includes("</think>");
    html += `
      <details class="think-box" ${isThinkingActive ? "open" : ""}>
        <summary><i class="fa-solid fa-brain"></i> ${isThinkingActive ? "Thinking..." : "Thought Process"}</summary>
        <div class="think-content">${escapeHtml(thinkText)}</div>
      </details>
    `;
  }
  if (mainText) {
    html += `<div class="md-content">${renderMarkdown(mainText)}</div>`;
  } else if (!thinkText) {
    html += `<div class="md-content"><span style="color:var(--text-secondary);">...</span></div>`;
  }
  return html;
}

function appendMessageElement(role, content) {
  const row = document.createElement("div");
  row.className = `msg-row ${role}`;

  const avatar = document.createElement("div");
  avatar.className = "msg-avatar";
  avatar.innerHTML = role === "user"
    ? '<i class="fa-solid fa-user"></i>'
    : '<i class="fa-solid fa-robot"></i>';

  const body = document.createElement("div");
  body.className = "msg-body";

  const bubble = document.createElement("div");
  bubble.className = "msg-bubble";

  if (role === "user") {
    bubble.textContent = content;
  } else {
    bubble.innerHTML = renderAssistantContent(content);
  }

  body.appendChild(bubble);

  if (role === "assistant") {
    const actions = document.createElement("div");
    actions.className = "msg-actions";
    const copyBtn = document.createElement("button");
    copyBtn.className = "msg-action-btn";
    copyBtn.innerHTML = '<i class="fa-regular fa-copy"></i> Copy';
    copyBtn.addEventListener("click", () => {
      const clean = (bubble.dataset.raw || content).replace(/<think>[\s\S]*?<\/think>/, "").trim();
      navigator.clipboard.writeText(clean);
      copyBtn.innerHTML = '<i class="fa-solid fa-check"></i> Copied';
      setTimeout(() => {
        copyBtn.innerHTML = '<i class="fa-regular fa-copy"></i> Copy';
      }, 1500);
    });
    actions.appendChild(copyBtn);
    body.appendChild(actions);
  }

  row.appendChild(avatar);
  row.appendChild(body);
  messagesList.appendChild(row);
  return bubble;
}

// Event delegation for code block Copy buttons
messagesList.addEventListener("click", (e) => {
  const btn = e.target.closest(".copy-code-btn");
  if (!btn) return;
  const code = decodeURIComponent(btn.dataset.code || "");
  navigator.clipboard.writeText(code);
  btn.innerHTML = '<i class="fa-solid fa-check"></i> Copied';
  setTimeout(() => {
    btn.innerHTML = '<i class="fa-regular fa-copy"></i> Copy';
  }, 1500);
});

function scrollToBottom() {
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Send Message & Stream Response
async function sendMessage(overrideText = null) {
  if (isGenerating) return;
  const text = (overrideText !== null ? overrideText : userInput.value).trim();
  if (!text) return;

  // Auto-load model if not loaded yet
  if (!engine) {
    await loadModel();
    if (!engine) return;
  }

  welcomeScreen.classList.add("hidden");

  // Create chat record if needed
  let chat = getActiveChat();
  if (!chat) {
    chat = {
      id: Date.now().toString(),
      title: text.slice(0, 40) + (text.length > 40 ? "..." : ""),
      messages: []
    };
    chats.unshift(chat);
    activeChatId = chat.id;
  }

  chat.messages.push({ role: "user", content: text });
  saveChatsToStorage();
  renderHistoryList();

  appendMessageElement("user", text);
  if (overrideText === null) {
    userInput.value = "";
    userInput.style.height = "auto";
  }
  scrollToBottom();

  // Build messages payload for Qwen 3
  const sysPrompt = systemPromptInput.value.trim() || "You are a helpful offline AI assistant.";
  const useThinking = thinkingToggle.checked;

  const apiMessages = [
    { role: "system", content: sysPrompt },
    ...chat.messages.map((m, idx) => {
      if (m.role === "user" && idx === chat.messages.length - 1) {
        // Qwen3 supports /think and /no_think control tags
        return { role: "user", content: useThinking ? m.content : `${m.content} /no_think` };
      }
      return { role: m.role, content: m.content };
    })
  ];

  const assistantBubble = appendMessageElement("assistant", "");
  scrollToBottom();

  isGenerating = true;
  sendBtn.classList.add("hidden");
  stopBtn.classList.remove("hidden");
  speedPill.classList.remove("hidden");
  speedText.textContent = "Generating...";

  let fullReply = "";
  let tokenCount = 0;
  const startTime = performance.now();

  try {
    const chunks = await engine.chat.completions.create({
      messages: apiMessages,
      temperature: parseFloat(tempSlider.value),
      top_p: useThinking ? 0.95 : 0.8,
      stream: true
    });

    for await (const chunk of chunks) {
      const delta = chunk.choices?.[0]?.delta?.content || "";
      if (delta) {
        fullReply += delta;
        tokenCount++;
        assistantBubble.dataset.raw = fullReply;
        assistantBubble.innerHTML = renderAssistantContent(fullReply);
        const elapsedSec = Math.max(0.01, (performance.now() - startTime) / 1000);
        speedText.textContent = `${(tokenCount / elapsedSec).toFixed(1)} tok/s`;
        scrollToBottom();
      }
    }
  } catch (err) {
    if (!fullReply) {
      fullReply = `Generation stopped or encountered an error: ${err.message || err}`;
      assistantBubble.innerHTML = renderAssistantContent(fullReply);
    }
  } finally {
    isGenerating = false;
    stopBtn.classList.add("hidden");
    sendBtn.classList.remove("hidden");

    chat.messages.push({ role: "assistant", content: fullReply });
    saveChatsToStorage();
    userInput.focus();
  }
}

stopBtn.addEventListener("click", () => {
  if (engine && isGenerating) {
    engine.interruptGenerate();
  }
});

sendBtn.addEventListener("click", () => sendMessage());

userInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

// Auto-resize textarea
userInput.addEventListener("input", () => {
  userInput.style.height = "auto";
  userInput.style.height = Math.min(userInput.scrollHeight, 180) + "px";
});

// Quick Prompt Cards
document.querySelectorAll(".prompt-card").forEach((card) => {
  card.addEventListener("click", () => {
    const prompt = card.dataset.prompt;
    if (prompt) sendMessage(prompt);
  });
});

// Initial render
renderHistoryList();
