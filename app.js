// S-Piko v1 Logic
const STORAGE_KEYS = {
  apiKey: "spiko_gemini_api_key",
  voiceName: "spiko_voice_name",
  theme: "spiko_theme",
  favorites: "spiko_favorites",
  history: "spiko_history"
};

let currentMode = "neutral";
let currentResult = null;
let currentCategory = OFFLINE_CATEGORIES[0].id;
let currentSavedSubtab = "favorites";
let recognition = null;
let isListening = false;

// Helpers
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function showToast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add("hidden"), 2300);
}

function getStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function setStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// Theme
function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEYS.theme) || "dark";
  if (saved === "light") {
    document.body.classList.add("light-matte");
    $("#themeToggle").textContent = "☀️";
  } else {
    document.body.classList.remove("light-matte");
    $("#themeToggle").textContent = "🌙";
  }
}

$("#themeToggle").addEventListener("click", () => {
  const isLight = document.body.classList.toggle("light-matte");
  localStorage.setItem(STORAGE_KEYS.theme, isLight ? "light" : "dark");
  $("#themeToggle").textContent = isLight ? "☀️" : "🌙";
});

// Tabs
$$(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    $$(".tab-btn").forEach((b) => b.classList.remove("active"));
    $$(".tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    $(`#tab-${btn.dataset.tab}`).classList.add("active");
    if (btn.dataset.tab === "saved") renderSaved();
  });
});

// Mode pills
$$(".mode-pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    $$(".mode-pill").forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    currentMode = pill.dataset.mode;
  });
});

// Speech Synthesis (Voz masculina US)
function getVoicesList() {
  if (!("speechSynthesis" in window)) return [];
  return window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("en"));
}

function pickMaleUSVoice(voices) {
  const savedName = localStorage.getItem(STORAGE_KEYS.voiceName);
  if (savedName) {
    const found = voices.find((v) => v.name === savedName);
    if (found) return found;
  }
  const maleHints = ["aaron", "alex", "daniel", "david", "fred", "mark", "matthew", "nathan", "tom", "google us english", "male"];
  const usVoices = voices.filter((v) => v.lang.toLowerCase().includes("us"));
  const pool = usVoices.length ? usVoices : voices;
  for (const hint of maleHints) {
    const match = pool.find((v) => v.name.toLowerCase().includes(hint));
    if (match) return match;
  }
  return pool[0] || null;
}

function populateVoiceSelect() {
  const select = $("#voiceSelect");
  const voices = getVoicesList();
  select.innerHTML = "";
  if (!voices.length) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "Voz automática del navegador (en-US)";
    select.appendChild(opt);
    return;
  }
  const saved = localStorage.getItem(STORAGE_KEYS.voiceName) || "";
  voices.forEach((v) => {
    const opt = document.createElement("option");
    opt.value = v.name;
    opt.textContent = `${v.name} (${v.lang})`;
    if (v.name === saved) opt.selected = true;
    select.appendChild(opt);
  });
}

if ("speechSynthesis" in window) {
  window.speechSynthesis.onvoiceschanged = populateVoiceSelect;
  populateVoiceSelect();
}

function speakText(text, rate = 1) {
  if (!("speechSynthesis" in window)) {
    showToast("Tu navegador no soporta audio de voz.");
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "en-US";
  utter.rate = rate;
  utter.pitch = 0.92;
  const voice = pickMaleUSVoice(getVoicesList());
  if (voice) utter.voice = voice;
  window.speechSynthesis.speak(utter);
}

// Speech Recognition (Mic)
const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;

function toggleMic() {
  if (!SpeechRec) {
    showToast("Usa el campo de texto (este navegador no soporta micrófono).");
    return;
  }
  if (isListening && recognition) {
    recognition.stop();
    return;
  }
  recognition = new SpeechRec();
  recognition.lang = "es-MX";
  recognition.interimResults = true;
  recognition.continuous = false;

  recognition.onstart = () => {
    isListening = true;
    $("#micBtn").classList.add("listening");
    $("#micStatus").textContent = "Escuchando en español...";
    $("#liveTranscript").classList.remove("hidden");
    $("#liveTranscript").textContent = "...";
  };

  recognition.onresult = (event) => {
    let transcript = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript;
    }
    $("#liveTranscript").textContent = transcript;
    if (event.results[0].isFinal) {
      handleTranslate(transcript.trim());
    }
  };

  recognition.onerror = (e) => {
    showToast("No se pudo escuchar. Intenta de nuevo.");
    resetMicUI();
  };

  recognition.onend = () => {
    resetMicUI();
  };

  recognition.start();
}

function resetMicUI() {
  isListening = false;
  $("#micBtn").classList.remove("listening");
  $("#micStatus").textContent = "Toca el micrófono y di algo en español";
}

$("#micBtn").addEventListener("click", toggleMic);

$("#manualForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const val = $("#manualInput").value.trim();
  if (!val) return;
  handleTranslate(val);
});

// Translate via Gemini API (or local demo fallback)
async function handleTranslate(spanishText) {
  $("#micStatus").textContent = "Traduciendo al inglés real...";
  $("#wordInspector").classList.add("hidden");

  const apiKey = (localStorage.getItem(STORAGE_KEYS.apiKey) || "").trim();
  if (!apiKey) {
    const demo = buildLocalFallback(spanishText);
    renderResult(demo);
    addToHistory(demo);
    showToast("Modo demo local (agrega tu API Key en ⚙️ para IA ilimitada).");
    $("#micStatus").textContent = "Toca el micrófono y di algo en español";
    return;
  }

  const modeLabels = {
    neutral: "Neutral / Cotidiano (EE. UU.)",
    slang: "Slang / Calle (EE. UU.)",
    work: "Trabajo / Casual (EE. UU.)"
  };

  const prompt = `Eres un tutor de inglés hablado de Estados Unidos.
Traduce la siguiente frase en español al estilo: "${modeLabels[currentMode]}".
Frase: "${spanishText}"

Responde ÚNICAMENTE con un JSON válido (sin markdown, sin backticks) con esta estructura exacta:
{
  "spanish": "${spanishText}",
  "mode": "${modeLabels[currentMode]}",
  "pronunciation": "Guía fonética aproximada en español de cómo suena real al decirlo rápido en EE. UU.",
  "explanation": "Explicación muy breve de por qué se dice así o qué significa el modismo.",
  "tokens": [
    {
      "text": "palabra o bloque",
      "type": "pron | verb | prep | noun | adj",
      "label": "Tipo gramatical en español",
      "meaning": "Significado en este contexto",
      "swaps": ["opción 1 (significado)", "opción 2 (significado)", "opción 3 (significado)"]
    }
  ]
}`;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.4 }
      })
    });

    if (!res.ok) throw new Error("Error de API");
    const data = await res.json();
    let text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    text = text.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(text);
    renderResult(parsed);
    addToHistory(parsed);
  } catch (err) {
    const fallback = buildLocalFallback(spanishText);
    renderResult(fallback);
    showToast("Sin conexión o clave inválida: mostrando modo local.");
  } finally {
    $("#micStatus").textContent = "Toca el micrófono y di algo en español";
  }
}

function buildLocalFallback(spanishText) {
  const lower = spanishText.toLowerCase();
  const match = LOCAL_DEMO_MAP.find((item) =>
    item.match.some((kw) => lower.includes(kw))
  );
  if (match) return { ...match, spanish: spanishText };

  return {
    spanish: spanishText,
    mode: "Demo local (configura tu API Key en ⚙️)",
    pronunciation: "Ai wana jir op da stor ril kuik.",
    explanation: "Con tu clave gratuita de Gemini API en Ajustes (⚙️), S-Piko traducirá exactamente lo que digas con segmentación por colores.",
    tokens: LOCAL_DEMO_MAP[0].tokens
  };
}

function renderResult(result) {
  currentResult = result;
  $("#resultCard").classList.remove("hidden");
  $("#resultModeTag").textContent = result.mode || currentMode;
  $("#spanishOriginal").textContent = `"${result.spanish}"`;
  $("#pronunciationGuide").textContent = result.pronunciation || "";
  $("#slangExplanation").textContent = result.explanation || "";

  const container = $("#segmentedSentence");
  container.innerHTML = "";
  (result.tokens || []).forEach((tok) => {
    const btn = document.createElement("button");
    btn.className = `token-chip ${tok.type || "adj"}`;
    btn.textContent = tok.text;
    btn.addEventListener("click", () => openWordInspector(tok));
    container.appendChild(btn);
  });

  updateFavButton();
}

function openWordInspector(tok) {
  $("#inspectorType").textContent = tok.label || "Gramática";
  $("#inspectorWord").textContent = tok.text;
  $("#inspectorMeaning").textContent = `Significa: "${tok.meaning || ""}"`;

  const swaps = $("#inspectorSwaps");
  swaps.innerHTML = "";
  (tok.swaps || []).forEach((s) => {
    const chip = document.createElement("button");
    chip.className = "swap-chip";
    chip.textContent = s;
    chip.addEventListener("click", () => {
      const englishOnly = s.split("(")[0].trim();
      speakText(englishOnly, 0.95);
    });
    swaps.appendChild(chip);
  });

  $("#wordInspector").classList.remove("hidden");
}

$("#closeInspector").addEventListener("click", () => {
  $("#wordInspector").classList.add("hidden");
});

function getCurrentEnglishSentence() {
  if (!currentResult?.tokens) return "";
  return currentResult.tokens.map((t) => t.text).join(" ");
}

$("#playNormalBtn").addEventListener("click", () => speakText(getCurrentEnglishSentence(), 1));
$("#playSlowBtn").addEventListener("click", () => speakText(getCurrentEnglishSentence(), 0.75));

// Favorites & History
function addToHistory(result) {
  const en = (result.tokens || []).map((t) => t.text).join(" ");
  const history = getStorage(STORAGE_KEYS.history, []);
  const entry = { en, es: result.spanish, note: result.explanation || "", pron: result.pronunciation || "" };
  const filtered = history.filter((item) => item.en !== en);
  filtered.unshift(entry);
  setStorage(STORAGE_KEYS.history, filtered.slice(0, 30));
}

function isFavorite(enText) {
  const favs = getStorage(STORAGE_KEYS.favorites, []);
  return favs.some((item) => item.en === enText);
}

function toggleFavorite(entry) {
  const favs = getStorage(STORAGE_KEYS.favorites, []);
  const exists = favs.some((item) => item.en === entry.en);
  const updated = exists ? favs.filter((item) => item.en !== entry.en) : [entry, ...favs];
  setStorage(STORAGE_KEYS.favorites, updated);
  showToast(exists ? "Quitado de favoritos" : "Guardado en favoritos ⭐");
  updateFavButton();
  if ($("#tab-saved").classList.contains("active")) renderSaved();
}

function updateFavButton() {
  const en = getCurrentEnglishSentence();
  $("#favResultBtn").textContent = isFavorite(en) ? "★" : "☆";
}

$("#favResultBtn").addEventListener("click", () => {
  if (!currentResult) return;
  toggleFavorite({
    en: getCurrentEnglishSentence(),
    es: currentResult.spanish,
    note: currentResult.explanation || "",
    pron: currentResult.pronunciation || ""
  });
});

// Categories (Offline)
function renderCategories() {
  const chips = $("#categoryChips");
  chips.innerHTML = "";
  OFFLINE_CATEGORIES.forEach((cat) => {
    const btn = document.createElement("button");
    btn.className = `cat-chip ${cat.id === currentCategory ? "active" : ""}`;
    btn.textContent = cat.label;
    btn.addEventListener("click", () => {
      currentCategory = cat.id;
      renderCategories();
    });
    chips.appendChild(btn);
  });

  const active = OFFLINE_CATEGORIES.find((c) => c.id === currentCategory);
  renderPhraseList($("#categoryList"), active?.phrases || [], "Aún no hay frases en esta categoría.");
}

function renderPhraseList(container, items, emptyText) {
  container.innerHTML = "";
  if (!items.length) {
    container.innerHTML = `<div class="empty-state">${emptyText}</div>`;
    return;
  }
  items.forEach((item) => {
    const card = document.createElement("div");
    card.className = "phrase-card";
    const favStar = isFavorite(item.en) ? "★" : "☆";
    card.innerHTML = `
      <div class="phrase-card-top">
        <span class="phrase-en">${item.en}</span>
        <button class="icon-btn-sm fav-toggle" aria-label="Favorito">${favStar}</button>
      </div>
      <div class="phrase-es">${item.es}</div>
      <div class="phrase-card-actions">
        <button class="mini-btn play-1x">🔊 1x</button>
        <button class="mini-btn play-slow">🐢 0.75x</button>
      </div>
    `;
    card.querySelector(".play-1x").addEventListener("click", () => speakText(item.en, 1));
    card.querySelector(".play-slow").addEventListener("click", () => speakText(item.en, 0.75));
    card.querySelector(".fav-toggle").addEventListener("click", () => {
      toggleFavorite(item);
      card.querySelector(".fav-toggle").textContent = isFavorite(item.en) ? "★" : "☆";
    });
    container.appendChild(card);
  });
}

// Saved tab
$$(".subtab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    $$(".subtab-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentSavedSubtab = btn.dataset.subtab;
    renderSaved();
  });
});

function renderSaved() {
  const isFav = currentSavedSubtab === "favorites";
  const items = getStorage(isFav ? STORAGE_KEYS.favorites : STORAGE_KEYS.history, []);
  const emptyMsg = isFav
    ? "Aún no guardas favoritos. Toca la estrella ☆ en cualquier frase."
    : "Tu historial aparecerá aquí cuando traduzcas frases.";
  renderPhraseList($("#savedList"), items, emptyMsg);
  $("#clearHistoryBtn").classList.toggle("hidden", isFav || !items.length);
}

$("#clearHistoryBtn").addEventListener("click", () => {
  setStorage(STORAGE_KEYS.history, []);
  renderSaved();
  showToast("Historial limpio");
});

// Settings modal
$("#settingsBtn").addEventListener("click", () => {
  $("#apiKeyInput").value = localStorage.getItem(STORAGE_KEYS.apiKey) || "";
  populateVoiceSelect();
  $("#settingsModal").classList.remove("hidden");
});

$("#closeSettings").addEventListener("click", () => {
  $("#settingsModal").classList.add("hidden");
});

$("#saveSettingsBtn").addEventListener("click", () => {
  localStorage.setItem(STORAGE_KEYS.apiKey, $("#apiKeyInput").value.trim());
  localStorage.setItem(STORAGE_KEYS.voiceName, $("#voiceSelect").value);
  $("#settingsModal").classList.add("hidden");
  showToast("Ajustes guardados");
});

// Init
initTheme();
renderCategories();
