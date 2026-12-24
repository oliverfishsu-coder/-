const defaultWords = [
  {
    jp: "猫",
    reading: "ねこ",
    type: "名詞",
    translation: "貓",
    etymology: "ネコ科の動物。かわいい。",
    example: "猫が窓辺で寝ています。",
    exampleTranslation: "貓正在窗邊睡覺。",
    image: ""
  },
  {
    jp: "犬",
    reading: "いぬ",
    type: "名詞",
    translation: "狗",
    etymology: "人に最もなじみ深い動物。",
    example: "公園で犬と散歩します。",
    exampleTranslation: "在公園和狗散步。",
    image: ""
  },
  {
    jp: "食べる",
    reading: "たべる",
    type: "動詞",
    translation: "吃",
    etymology: "口に入れて栄養をとる。",
    example: "朝ごはんを食べます。",
    exampleTranslation: "吃早餐。",
    image: ""
  },
  {
    jp: "飲む",
    reading: "のむ",
    type: "動詞",
    translation: "喝",
    etymology: "液体を口から体に入れる。",
    example: "お茶を飲みます。",
    exampleTranslation: "喝茶。",
    image: ""
  },
  {
    jp: "学校",
    reading: "がっこう",
    type: "名詞",
    translation: "學校",
    etymology: "勉強するための場所。",
    example: "毎日学校へ行きます。",
    exampleTranslation: "每天去學校。",
    image: ""
  },
  {
    jp: "友達",
    reading: "ともだち",
    type: "名詞",
    translation: "朋友",
    etymology: "気持ちを分かち合う人。",
    example: "友達と映画を見ました。",
    exampleTranslation: "和朋友看了電影。",
    image: ""
  },
  {
    jp: "美しい",
    reading: "うつくしい",
    type: "形容詞",
    translation: "美麗的",
    etymology: "見て心がよろこぶこと。",
    example: "美しい花が咲いています。",
    exampleTranslation: "美麗的花正在綻放。",
    image: ""
  },
  {
    jp: "ありがとう",
    reading: "ありがとう",
    type: "感謝",
    translation: "謝謝",
    etymology: "相手への感謝を伝える言葉。",
    example: "手伝ってくれてありがとう。",
    exampleTranslation: "謝謝你幫忙。",
    image: ""
  }
];

const STORAGE_KEY = "nihongo-flashcards";
const words = loadWords();
let currentIndex = 0;

const elements = {
  flashcard: document.querySelector("#flashcard"),
  wordJp: document.querySelector("#wordJp"),
  wordReading: document.querySelector("#wordReading"),
  wordType: document.querySelector("#wordType"),
  backWordType: document.querySelector("#backWordType"),
  wordTranslation: document.querySelector("#wordTranslation"),
  wordEtymology: document.querySelector("#wordEtymology"),
  wordExample: document.querySelector("#wordExample"),
  exampleTranslation: document.querySelector("#exampleTranslation"),
  cardImage: document.querySelector("#cardImage"),
  progressText: document.querySelector("#progressText"),
  progressFill: document.querySelector("#progressFill"),
  rememberButton: document.querySelector("#rememberButton"),
  sidePanel: document.querySelector("#sidePanel"),
  overlay: document.querySelector("#overlay"),
  wordList: document.querySelector("#wordList"),
  wordCount: document.querySelector("#wordCount")
};

function loadWords() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) && saved.length ? saved : defaultWords;
  } catch {
    return defaultWords;
  }
}

function saveWords() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(words));
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderWord() {
  if (!words.length) {
    elements.wordJp.textContent = "空";
    elements.wordReading.textContent = "から";
    elements.wordType.textContent = "單字";
    elements.backWordType.textContent = "單字";
    elements.wordTranslation.textContent = "請新增單字";
    elements.wordEtymology.textContent = "點擊管理單字開始新增。";
    elements.wordExample.textContent = "";
    elements.exampleTranslation.textContent = "";
    elements.progressText.textContent = "0 / 0";
    elements.progressFill.style.width = "0%";
    return;
  }

  if (currentIndex >= words.length) currentIndex = 0;
  const word = words[currentIndex];
  elements.wordJp.textContent = word.jp;
  elements.wordReading.textContent = word.reading;
  elements.wordType.textContent = word.type || "單字";
  elements.backWordType.textContent = word.type || "單字";
  elements.wordTranslation.textContent = word.translation;
  elements.wordEtymology.textContent = word.etymology || "尚未填入造詞說明";
  elements.wordExample.textContent = word.example || "尚未填入例句";
  elements.exampleTranslation.textContent = word.exampleTranslation || "";
  elements.cardImage.style.backgroundImage = word.image
    ? `url("${String(word.image).replaceAll('"', "%22")}")`
    : "";
  elements.progressText.textContent = `${currentIndex + 1} / ${words.length}`;
  elements.progressFill.style.width = `${((currentIndex + 1) / words.length) * 100}%`;
  elements.rememberButton.classList.remove("done");
  elements.rememberButton.innerHTML = "<span>✓</span> 我記得了";
  elements.flashcard.classList.remove("flipped");
  renderWordList();
}

function renderWordList() {
  elements.wordCount.textContent = `${words.length} words`;
  elements.wordList.innerHTML = words.map((word, index) => `
    <div class="word-list-item ${index === currentIndex ? "selected" : ""}" data-index="${index}">
      <div class="mini-thumb" ${word.image ? `style="background-image:url('${escapeHtml(word.image)}')"` : ""}>
        ${word.image ? "" : escapeHtml(word.jp.slice(0, 1))}
      </div>
      <div class="word-list-copy">
        <strong>${escapeHtml(word.jp)}</strong>
        <span>${escapeHtml(word.reading)} · ${escapeHtml(word.translation)}</span>
      </div>
      <button class="delete-word" type="button" data-delete="${index}" aria-label="刪除 ${escapeHtml(word.jp)}">×</button>
    </div>
  `).join("");
}

function moveWord(direction) {
  if (!words.length) return;
  currentIndex = (currentIndex + direction + words.length) % words.length;
  renderWord();
}

function togglePanel(open) {
  elements.sidePanel.classList.toggle("open", open);
  elements.overlay.classList.toggle("show", open);
  elements.sidePanel.setAttribute("aria-hidden", String(!open));
}

elements.flashcard.addEventListener("click", (event) => {
  if (event.target.closest("button")) return;
  elements.flashcard.classList.toggle("flipped");
});

elements.flashcard.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    elements.flashcard.classList.toggle("flipped");
  }
});

document.querySelector("#previousButton").addEventListener("click", () => moveWord(-1));
document.querySelector("#nextButton").addEventListener("click", () => moveWord(1));

elements.rememberButton.addEventListener("click", () => {
  elements.rememberButton.classList.toggle("done");
  elements.rememberButton.innerHTML = elements.rememberButton.classList.contains("done")
    ? "<span>✓</span> 已記得"
    : "<span>✓</span> 我記得了";
});

document.querySelector("#manageButton").addEventListener("click", () => togglePanel(true));
document.querySelector("#closePanel").addEventListener("click", () => togglePanel(false));
elements.overlay.addEventListener("click", () => togglePanel(false));

elements.wordList.addEventListener("click", (event) => {
  const deleteButton = event.target.closest("[data-delete]");
  if (deleteButton) {
    words.splice(Number(deleteButton.dataset.delete), 1);
    currentIndex = Math.min(currentIndex, Math.max(words.length - 1, 0));
    saveWords();
    renderWord();
    return;
  }

  const item = event.target.closest("[data-index]");
  if (item) {
    currentIndex = Number(item.dataset.index);
    renderWord();
  }
});

function speak(text) {
  if (!text || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ja-JP";
  utterance.rate = 0.85;
  window.speechSynthesis.speak(utterance);
}

document.querySelector("#soundButton").addEventListener("click", () => speak(elements.wordJp.textContent));
document.querySelector("#backSoundButton").addEventListener("click", () => speak(elements.wordJp.textContent));

const form = document.querySelector("#wordForm");
const fields = {
  jp: document.querySelector("#jpInput"),
  reading: document.querySelector("#readingInput"),
  type: document.querySelector("#typeInput"),
  translation: document.querySelector("#translationInput"),
  etymology: document.querySelector("#etymologyInput"),
  image: document.querySelector("#imageInput"),
  example: document.querySelector("#exampleInput"),
  exampleTranslation: document.querySelector("#exampleTranslationInput")
};
const imagePreview = document.querySelector("#imagePreview");

fields.image.addEventListener("input", () => {
  const value = fields.image.value.trim();
  if (value) {
    imagePreview.style.backgroundImage = `url("${value.replaceAll('"', "%22")}")`;
    imagePreview.classList.add("has-image");
  } else {
    imagePreview.style.backgroundImage = "";
    imagePreview.classList.remove("has-image");
  }
});

async function fetchWikimediaImage(term) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(term)}&gsrnamespace=6&gsrlimit=1&prop=imageinfo&iiprop=url&format=json&origin=*`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("圖片 API 無法使用");
  const data = await response.json();
  const pages = data.query?.pages ? Object.values(data.query.pages) : [];
  return pages[0]?.imageinfo?.[0]?.url || "";
}

async function translateToChinese(text, sourceLanguage = "en") {
  if (!text) return "";
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sourceLanguage}|zh-TW`;
    const response = await fetch(url);
    if (!response.ok) return text;
    const data = await response.json();
    return data.responseData?.translatedText || text;
  } catch {
    return text;
  }
}

async function autoFillWord() {
  const jp = fields.jp.value.trim();
  if (!jp) {
    document.querySelector("#apiStatus").textContent = "請先輸入日文單字";
    fields.jp.focus();
    return;
  }

  const button = document.querySelector("#autoFillButton");
  const status = document.querySelector("#apiStatus");
  button.disabled = true;
  button.classList.add("loading");
  status.textContent = "正在查詢單字資料...";

  try {
    let foundEntry = false;

    try {
      const response = await fetch(
        `https://jisho.org/api/v1/search/words?keyword=${encodeURIComponent(jp)}`
      );
      if (response.ok) {
        const data = await response.json();
        const entry = data.data?.[0];
        if (entry) {
          foundEntry = true;
          const japanese = entry.japanese?.find((item) => item.word === jp) || entry.japanese?.[0] || {};
          const senses = entry.senses?.[0];
          const english = senses?.english_definitions?.join("、") || "";
          const chinese = await translateToChinese(english);
          fields.reading.value = japanese.reading || entry.japanese?.[0]?.reading || "";
          fields.type.value = senses?.parts_of_speech?.[0] || "名詞";
          fields.translation.value = chinese;
          fields.etymology.value = senses?.english_definitions?.join("；") || "";
          fields.example.value = entry.sentences?.[0]?.japanese || `私は${jp}を覚えます。`;
          fields.exampleTranslation.value = entry.sentences?.[0]?.english || `我記住「${chinese || jp}」。`;
        }
      }
    } catch {
      foundEntry = false;
    }

    if (!foundEntry) {
      const chinese = await translateToChinese(jp, "ja");
      fields.reading.value = fields.reading.value.trim();
      fields.type.value = fields.type.value.trim() || "名詞";
      fields.translation.value = chinese;
      fields.etymology.value = `「${jp}」的意思與用法可在右側補充。`;
      fields.example.value = `私は${jp}を覚えます。`;
      fields.exampleTranslation.value = `我記住「${chinese || jp}」。`;
    }

    let image = "";
    try {
      image = await fetchWikimediaImage(jp);
    } catch {
      image = "";
    }
    fields.image.value = image;

    if (image) {
      imagePreview.style.backgroundImage = `url("${image.replaceAll('"', "%22")}")`;
      imagePreview.classList.add("has-image");
    } else {
      imagePreview.style.backgroundImage = "";
      imagePreview.classList.remove("has-image");
    }

    status.textContent = "已自動填入，可再手動微調";
  } catch (error) {
    status.textContent = error.message || "自動填入失敗";
  } finally {
    button.disabled = false;
    button.classList.remove("loading");
  }
}

document.querySelector("#autoFillButton").addEventListener("click", autoFillWord);

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const jp = fields.jp.value.trim();
  if (!jp) {
    fields.jp.focus();
    return;
  }

  const word = {
    jp,
    reading: fields.reading.value.trim(),
    type: fields.type.value.trim() || "名詞",
    translation: fields.translation.value.trim(),
    etymology: fields.etymology.value.trim(),
    image: fields.image.value.trim(),
    example: fields.example.value.trim(),
    exampleTranslation: fields.exampleTranslation.value.trim()
  };

  words.push(word);
  currentIndex = words.length - 1;
  saveWords();
  renderWord();
  form.reset();
  imagePreview.style.backgroundImage = "";
  imagePreview.classList.remove("has-image");
  document.querySelector("#apiStatus").textContent = "單字已加入！";
});
