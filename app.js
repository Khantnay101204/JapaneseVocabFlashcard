// --- THEME TOGGLE LOGIC ---
if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark-mode");
}

window.toggleTheme = function () {
  document.body.classList.toggle("dark-mode");
  const isDark = document.body.classList.contains("dark-mode");
  localStorage.setItem("theme", isDark ? "dark" : "light");
};

// --- APP STATE ---
let flashcardData = { kanji: [], vocab: [] };
let activeDeck = [];
let failedDeck = [];
let firstTrialFailures = [];
let currentCard = null;
let currentMode = "";
let isFirstPass = true;

// DOM Elements
const menuScreen = document.getElementById("menu-screen");
const cardScreen = document.getElementById("card-screen");
const completeScreen = document.getElementById("complete-screen");
const reviewModal = document.getElementById("review-modal");
const mistakesListEl = document.getElementById("mistakes-list");
const frontEl = document.getElementById("card-front");
const backEl = document.getElementById("card-back");
const dividerEl = document.getElementById("card-divider");
const btnShow = document.getElementById("btn-show");
const evalButtons = document.getElementById("eval-buttons");
const cardsLeftEl = document.getElementById("cards-left");

// --- CSV FILE PARSER ---
document.getElementById("csv-upload").addEventListener("change", function (e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (event) {
    const csvText = event.target.result;
    parseCSVToObjects(csvText);
  };
  reader.readAsText(file);
});

function parseCSVToObjects(text) {
  flashcardData = { kanji: [], vocab: [] };
  const rows = text.split("\n");

  for (let i = 1; i < rows.length; i++) {
    if (!rows[i].trim()) continue;
    const columns = rows[i].split(",");
    if (columns.length < 3) continue;

    const type = columns[0].trim().toLowerCase();
    const front = columns[1].trim();
    const meaning = columns[2].trim();
    const sound = columns[3] ? columns[3].trim() : "";
    const examplesStr = columns[4] ? columns[4].trim() : "";
    const examplesArr = examplesStr ? examplesStr.split("|") : [];

    if (type === "kanji") {
      flashcardData.kanji.push({
        front: front,
        back: { meaning: meaning, sound: sound, examples: examplesArr },
      });
    } else if (type === "vocab") {
      flashcardData.vocab.push({
        front: front,
        back: { meaning: meaning, examples: examplesArr },
      });
    }
  }

  document.getElementById("upload-status").textContent =
    `Loaded ${flashcardData.kanji.length} Kanji, ${flashcardData.vocab.length} Vocab`;
  document.getElementById("upload-status").style.color = "var(--correct-color)";

  document.getElementById("btn-start-kanji").disabled = false;
  document.getElementById("btn-start-vocab").disabled = false;
}

// --- TEXT PARSERS ---
function stripFurigana(text) {
  return text.replace(/\[.*?\]/g, "");
}
function renderFurigana(text) {
  return text.replace(
    /([\u4e00-\u9faf\u3005]+)\[(.*?)\]/g,
    "<ruby>$1<rt>$2</rt></ruby>",
  );
}

// --- AUDIO ENGINE (HARDCODED TO GOOGLE) ---
let targetVoice = null;

function setTargetVoice() {
  const voices = window.speechSynthesis.getVoices();
  // Hunt specifically for Google's Japanese voice, with a safe fallback just in case
  targetVoice =
    voices.find(
      (v) => v.name === "Google 日本語" || v.name === "Google Japanese",
    ) ||
    voices.find((v) => v.lang.includes("ja") && v.name.includes("Google")) ||
    voices.find((v) => v.lang.includes("ja"));
}

// Chrome loads voices asynchronously, so we wait for them to be ready
window.speechSynthesis.onvoiceschanged = setTargetVoice;

window.playPronunciation = function (text) {
  window.speechSynthesis.cancel();

  // Cut off the English translation if it exists (split at the dash)
  const japanesePartOnly = text.split(/\s*-\s*/)[0];

  const cleanText = stripFurigana(japanesePartOnly);
  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = "ja-JP";
  utterance.rate = 0.85;

  // Double check if voice loaded late
  if (!targetVoice) setTargetVoice();

  if (targetVoice) {
    utterance.voice = targetVoice;
  }

  window.speechSynthesis.speak(utterance);
};

// --- GAME LOOP ---
window.startRound = function (mode) {
  if (flashcardData[mode].length === 0) return alert(`No ${mode} words found!`);

  currentMode = mode;
  activeDeck = [...flashcardData[mode]];
  failedDeck = [];
  firstTrialFailures = [];
  isFirstPass = true;

  shuffle(activeDeck);
  menuScreen.classList.add("hidden");
  completeScreen.classList.add("hidden");
  cardScreen.classList.remove("hidden");
  drawNextCard();
};

function drawNextCard() {
  if (activeDeck.length === 0) {
    if (failedDeck.length > 0) {
      reviewModal.classList.remove("hidden");
      return;
    } else {
      showCompletionScreen();
      return;
    }
  }

  currentCard = activeDeck.pop();
  cardsLeftEl.textContent = activeDeck.length + failedDeck.length + 1;
  frontEl.textContent = stripFurigana(currentCard.front);
  backEl.innerHTML = "";
  backEl.classList.add("hidden");
  dividerEl.classList.add("hidden");
  btnShow.classList.remove("hidden");
  evalButtons.classList.add("hidden");
}

window.startReviewRound = function () {
  reviewModal.classList.add("hidden");
  activeDeck = [...failedDeck];
  failedDeck = [];
  isFirstPass = false;
  shuffle(activeDeck);
  drawNextCard();
};

window.revealAnswer = function () {
  btnShow.classList.add("hidden");
  evalButtons.classList.remove("hidden");
  dividerEl.classList.remove("hidden");
  backEl.classList.remove("hidden");

  const back = currentCard.back;
  frontEl.innerHTML = renderFurigana(currentCard.front);

  const examplesHTML = back.examples
    .map((ex) => {
      const safeEx = ex.replace(/'/g, "\\'");
      return `
      <div class="example-item">
        <button class="btn-audio-small" onclick="playPronunciation('${safeEx}')" title="Listen to example">🔊</button>
        <span>${renderFurigana(ex)}</span>
      </div>
    `;
    })
    .join("");

  if (currentMode === "vocab") {
    backEl.innerHTML = `
      <div class="sound-row"><button class="btn-audio" onclick="playPronunciation('${currentCard.front}')">🔊</button></div>
      <div class="meaning">${back.meaning}</div>
      <div class="examples">${examplesHTML}</div>
    `;
  } else if (currentMode === "kanji") {
    backEl.innerHTML = `
      <div class="meaning">${back.meaning}</div>
      <div class="sound-row"><span class="sound">[ ${back.sound} ]</span><button class="btn-audio" onclick="playPronunciation('${currentCard.front}')">🔊</button></div>
      <div class="examples">${examplesHTML}</div>
    `;
  }
};

window.handleAnswer = function (isCorrect) {
  if (!isCorrect) {
    failedDeck.push(currentCard);
    if (isFirstPass) firstTrialFailures.push(currentCard);
  }
  drawNextCard();
};

function showCompletionScreen() {
  cardScreen.classList.add("hidden");
  completeScreen.classList.remove("hidden");

  if (firstTrialFailures.length > 0) {
    mistakesListEl.innerHTML = firstTrialFailures
      .map((card) => {
        const extra = currentMode === "vocab" ? "" : `(${card.back.sound})`;
        return `<div class="mistake-item"><span class="mistake-front">${renderFurigana(card.front)}</span> <span>${extra} - ${card.back.meaning}</span></div>`;
      })
      .join("");
  } else {
    mistakesListEl.innerHTML = `<p style="padding: 20px; color: var(--correct-color);">Flawless victory!</p>`;
  }
}

window.returnToMenu = function () {
  completeScreen.classList.add("hidden");
  document.getElementById("csv-upload").value = "";
  document.getElementById("upload-status").textContent = "Waiting for file...";
  document.getElementById("upload-status").style.color =
    "var(--text-secondary)";
  document.getElementById("btn-start-kanji").disabled = true;
  document.getElementById("btn-start-vocab").disabled = true;
  menuScreen.classList.remove("hidden");
};

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}
