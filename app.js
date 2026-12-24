// S-Piko v1.4 Logic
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
let lastTranscript = "";

// Activity state
let activeToken = null;
let activityItems = [];
let activityIndex = 0;
let activityScore = 0;

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function showToast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add("hidden"), 2500);
}

function showErrorBanner(title, detail) {
  $("#errorTitle").textContent = title;
  $("#errorDetail").textContent = detail;
  $("#errorBanner").classList.remove("hidden");
}

function hideErrorBanner() {
  $("#errorBanner").classList.add("hidden");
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
  document.body.classList.toggle("light-matte", saved === "light");
}

$("#themeToggle").addEventListener("click", () => {
  const isLight = document.body.classList.toggle("light-matte");
  localStorage.setItem(STORAGE_KEYS.theme, isLight ? "light" : "dark");
});

// Tabs with smooth fade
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
  if (!text) return;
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

// Speech Recognition (Mic) -> Direct to editable textarea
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
    lastTranscript = "";
    $("#micBtn").classList.add("listening");
    $("#micStatus").textContent = "Escuchando en español... (toca de nuevo para terminar)";
    $("#manualInput").value = "";
  };

  recognition.onresult = (event) => {
    let transcript = "";
    for (let i = 0; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript;
    }
    lastTranscript = transcript.trim();
    $("#manualInput").value = lastTranscript;
  };

  recognition.onerror = () => {
    showToast("No se pudo escuchar. Intenta de nuevo o escribe arriba.");
    resetMicUI();
  };

  recognition.onend = () => {
    resetMicUI();
    const textToTranslate = ($("#manualInput").value || lastTranscript).trim();
    if (textToTranslate) {
      handleTranslate(textToTranslate);
    }
  };

  recognition.start();
}

function resetMicUI() {
  isListening = false;
  $("#micBtn").classList.remove("listening");
  $("#micStatus").textContent = "Toca el micrófono y di algo en español";
}

$("#micBtn").addEventListener("click", toggleMic);

$("#clearInputBtn").addEventListener("click", () => {
  $("#manualInput").value = "";
  $("#manualInput").focus();
});

$("#manualForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const val = $("#manualInput").value.trim();
  if (!val) {
    showToast("Escribe o dicta una frase primero.");
    return;
  }
  handleTranslate(val);
});

// Translate via Gemini API (gemini-3.5-flash-lite)
async function handleTranslate(spanishText) {
  hideErrorBanner();
  closeInspector();
  $("#micStatus").textContent = "Traduciendo al inglés real...";

  const apiKey = (localStorage.getItem(STORAGE_KEYS.apiKey) || "").trim();
  if (!apiKey) {
    const demo = { ...LOCAL_DEMO_MAP[0], spanish: spanishText };
    renderResult(demo);
    showToast("Configura tu API Key en Ajustes para traducir con IA.");
    $("#micStatus").textContent = "Toca el micrófono y di algo en español";
    return;
  }

  const modeLabels = {
    neutral: "Neutral / Cotidiano (EE. UU.)",
    slang: "Slang / Calle (EE. UU.)",
    work: "Trabajo / Casual (EE. UU.)"
  };

  const safeSpanish = spanishText.replace(/"/g, "'");

  const prompt = `Eres un tutor de inglés hablado de Estados Unidos.
Traduce la siguiente frase en español al estilo: "${modeLabels[currentMode]}".
Frase: "${safeSpanish}"

Responde ÚNICAMENTE con un JSON válido (sin markdown, sin backticks) con esta estructura exacta:
{
  "spanish": "${safeSpanish}",
  "mode": "${modeLabels[currentMode]}",
  "pronunciation": "Guía fonética aproximada en español de cómo suena real al decirlo rápido en EE. UU.",
  "explanation": "Explicación muy breve de por qué se dice así o qué significa el modismo.",
  "tokens": [
    {
      "text": "palabra o bloque",
      "type": "pron | verb | prep | noun | adj",
      "label": "Tipo gramatical en español",
      "meaning": "Significado en este contexto",
      "usage": "Explicación clara de para qué se usa esta palabra o bloque en el inglés real.",
      "swaps": ["opción 1 (significado)", "opción 2 (significado)", "opción 3 (significado)"],
      "examples": [
        { "en": "Oración rápida 1 en inglés", "es": "Traducción 1" },
        { "en": "Oración rápida 2 en inglés", "es": "Traducción 2" },
        { "en": "Oración rápida 3 en inglés", "es": "Traducción 3" },
        { "en": "Oración rápida 4 en inglés", "es": "Traducción 4" },
        { "en": "Oración rápida 5 en inglés", "es": "Traducción 5" }
      ],
      "grammarRules": [
        { "rule": "Nombre corto de la regla gramatical", "en": "Ejemplo en inglés aplicando esa regla", "es": "Traducción" },
        { "rule": "Otra regla gramatical con esa palabra", "en": "Ejemplo en inglés", "es": "Traducción" }
      ]
    }
  ]
}`;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.4,
          responseMimeType: "application/json"
        }
      })
    });

    if (!res.ok) {
      let errMsg = `Código HTTP ${res.status}`;
      try {
        const errJson = await res.json();
        if (errJson?.error?.message) errMsg += ` — ${errJson.error.message}`;
      } catch {}
      throw new Error(errMsg);
    }

    const data = await res.json();
    let text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    text = text.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(text);
    renderResult(parsed);
    addToHistory(parsed);
  } catch (err) {
    showErrorBanner("No se pudo traducir con Gemini API", err.message || "Revisa tu conexión o que la clave esté bien copiada.");
  } finally {
    $("#micStatus").textContent = "Toca el micrófono y di algo en español";
  }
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
    btn.addEventListener("click", () => {
      $$(".token-chip").forEach((c) => c.classList.remove("selected"));
      btn.classList.add("selected");
      openWordInspector(tok);
    });
    container.appendChild(btn);
  });

  updateFavButton();
}

function openWordInspector(tok) {
  activeToken = tok;
  resetActivityUI();

  $("#inspectorType").textContent = tok.label || "Gramática";
  $("#inspectorWord").textContent = tok.text;
  $("#inspectorMeaning").textContent = `Significa: "${tok.meaning || ""}"`;

  if (tok.usage) {
    $("#inspectorUsage").textContent = tok.usage;
    $("#inspectorUsageBox").classList.remove("hidden");
  } else {
    $("#inspectorUsageBox").classList.add("hidden");
  }

  const swaps = $("#inspectorSwaps");
  swaps.innerHTML = "";
  (tok.swaps || []).forEach((s) => {
    const chip = document.createElement("button");
    chip.className = "swap-chip";
    chip.textContent = s;
    chip.addEventListener("click", () => {
      speakText(s.split("(")[0].trim(), 0.95);
    });
    swaps.appendChild(chip);
  });

  const exContainer = $("#inspectorExamples");
  exContainer.innerHTML = "";
  if (Array.isArray(tok.examples) && tok.examples.length) {
    tok.examples.slice(0, 5).forEach((ex) => {
      const div = document.createElement("div");
      div.className = "example-item";
      div.innerHTML = `<span class="example-en">${ex.en}</span><span class="example-es">${ex.es}</span>`;
      div.addEventListener("click", () => speakText(ex.en, 0.95));
      exContainer.appendChild(div);
    });
    $("#inspectorExamplesBox").classList.remove("hidden");
    $("#activityStartBox").classList.remove("hidden");
  } else {
    $("#inspectorExamplesBox").classList.add("hidden");
    $("#activityStartBox").classList.add("hidden");
  }

  const gContainer = $("#inspectorGrammar");
  gContainer.innerHTML = "";
  if (Array.isArray(tok.grammarRules) && tok.grammarRules.length) {
    tok.grammarRules.forEach((g) => {
      const div = document.createElement("div");
      div.className = "grammar-item";
      div.innerHTML = `<span class="grammar-rule">${g.rule}</span><span class="example-en">${g.en}</span><span class="example-es">${g.es}</span>`;
      div.addEventListener("click", () => speakText(g.en, 0.95));
      gContainer.appendChild(div);
    });
    $("#inspectorGrammarBox").classList.remove("hidden");
  } else {
    $("#inspectorGrammarBox").classList.add("hidden");
  }

  $("#wordInspectorWrap").classList.add("open");
}

function closeInspector() {
  $("#wordInspectorWrap").classList.remove("open");
  $$(".token-chip").forEach((c) => c.classList.remove("selected"));
  resetActivityUI();
}

$("#closeInspector").addEventListener("click", closeInspector);

// --- Mini Activity (5 quick reinforcement questions) ---
function normalizeAnswer(str) {
  return (str || "")
    .toLowerCase()
    .replace(/[.,!?;:"'’`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function resetActivityUI() {
  $("#activityContainer").classList.add("hidden");
  $("#activitySummary").classList.add("hidden");
  $("#activityFeedback").classList.add("hidden");
  $("#activityHintText").classList.add("hidden");
  $("#activityNextBtn").classList.add("hidden");
  $("#activityListenSentenceBtn").classList.add("hidden");
  if (activeToken && Array.isArray(activeToken.examples) && activeToken.examples.length) {
    $("#activityStartBox").classList.remove("hidden");
  }
}

function startActivity() {
  if (!activeToken || !Array.isArray(activeToken.examples) || !activeToken.examples.length) {
    showToast("No hay frases de práctica para esta palabra.");
    return;
  }
  activityItems = activeToken.examples.slice(0, 5);
  activityIndex = 0;
  activityScore = 0;
  $("#activityStartBox").classList.add("hidden");
  $("#activitySummary").classList.add("hidden");
  $("#activityContainer").classList.remove("hidden");
  renderActivityQuestion();
  $("#activityContainer").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function renderActivityQuestion() {
  const item = activityItems[activityIndex];
  $("#activityProgress").textContent = `Pregunta ${activityIndex + 1} de ${activityItems.length}`;
  $("#activityQuestionEs").textContent = item.es;
  $("#activityInput").value = "";
  $("#activityHintText").classList.add("hidden");
  $("#activityFeedback").classList.add("hidden");
  $("#activityNextBtn").classList.add("hidden");
  $("#activityListenSentenceBtn").classList.add("hidden");
  $("#activityCheckBtn").classList.remove("hidden");
  $("#activityHintBtn").classList.remove("hidden");
  $("#activityInput").focus();
}

function checkActivityAnswer() {
  const item = activityItems[activityIndex];
  const userAns = normalizeAnswer($("#activityInput").value);
  const correctAns = normalizeAnswer(item.en);

  if (!userAns) {
    showToast("Escribe cómo se dice antes de comprobar.");
    return;
  }

  const fb = $("#activityFeedback");
  fb.classList.remove("hidden", "correct", "wrong");

  if (userAns === correctAns) {
    activityScore++;
    fb.classList.add("correct");
    fb.innerHTML = `<strong>¡Exacto!</strong> Así se escribe: <span>${item.en}</span>`;
  } else {
    fb.classList.add("wrong");
    fb.innerHTML = `<strong>Casi.</strong> Forma real: <span>${item.en}</span>`;
  }

  speakText(item.en, 0.95);
  $("#activityCheckBtn").classList.add("hidden");
  $("#activityHintBtn").classList.add("hidden");
  $("#activityListenSentenceBtn").classList.remove("hidden");
  $("#activityNextBtn").textContent = activityIndex + 1 < activityItems.length ? "Siguiente" : "Ver resultado";
  $("#activityNextBtn").classList.remove("hidden");
}

function nextActivityStep() {
  if (activityIndex + 1 < activityItems.length) {
    activityIndex++;
    renderActivityQuestion();
  } else {
    $("#activityContainer").classList.add("hidden");
    $("#activitySummary").classList.remove("hidden");
    $("#summaryScore").textContent = `Acertaste ${activityScore} de ${activityItems.length} usando "${activeToken?.text || ""}".`;
    if (activeToken?.text) speakText(activeToken.text, 0.92);
  }
}

$("#startActivityBtn").addEventListener("click", startActivity);
$("#activityCheckBtn").addEventListener("click", checkActivityAnswer);
$("#activityNextBtn").addEventListener("click", nextActivityStep);
$("#activityHintBtn").addEventListener("click", () => {
  const item = activityItems[activityIndex];
  const words = item.en.split(" ");
  const hint = words.slice(0, Math.min(2, words.length)).join(" ") + " ...";
  $("#activityHintText").textContent = `Pista: empieza con "${hint}"`;
  $("#activityHintText").classList.remove("hidden");
});
$("#activityListenWordBtn").addEventListener("click", () => {
  if (activeToken?.text) speakText(activeToken.text, 0.9);
});
$("#activityListenSentenceBtn").addEventListener("click", () => {
  const item = activityItems[activityIndex];
  if (item?.en) speakText(item.en, 0.95);
});
$("#summaryListenBtn").addEventListener("click", () => {
  if (activeToken?.text) speakText(activeToken.text, 0.9);
});
$("#summaryRetryBtn").addEventListener("click", startActivity);
$("#activityInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    if (!$("#activityCheckBtn").classList.contains("hidden")) {
      checkActivityAnswer();
    } else if (!$("#activityNextBtn").classList.contains("hidden")) {
      nextActivityStep();
    }
  }
});

// Audio main buttons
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
  showToast(exists ? "Quitado de favoritos" : "Guardado en favoritos");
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
        <button class="mini-btn play-1x">1x</button>
        <button class="mini-btn play-slow">0.75x</button>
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
  const cleanKey = $("#apiKeyInput").value.trim();
  localStorage.setItem(STORAGE_KEYS.apiKey, cleanKey);
  localStorage.setItem(STORAGE_KEYS.voiceName, $("#voiceSelect").value);
  $("#settingsModal").classList.add("hidden");
  hideErrorBanner();
  showToast("Ajustes guardados");
});

// Init
initTheme();
renderCategories();
