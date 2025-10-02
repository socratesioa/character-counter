// Dark/Light Mode
const toggleBtn = document.getElementById("modeToggle");
const body = document.body;
const img = toggleBtn.querySelector("img");
const logo = document.getElementById("logo");

toggleBtn.addEventListener("click", () => {
  const isLight = body.classList.toggle("light");

  if (isLight) {
    img.src = "./assets/images/icon-moon.svg";
    img.alt = "Dark Mode";
    toggleBtn.setAttribute("aria-label", "Toggle Dark Mode");
    logo.src = "./assets/images/logo-light-theme.svg";
  } else {
    img.src = "./assets/images/icon-sun.svg";
    img.alt = "Light Mode";
    toggleBtn.setAttribute("aria-label", "Toggle Light Mode");
    logo.src = "./assets/images/logo-dark-theme.svg";
  }
});

// Helper Functions
function countCharacters(text, excludeSpaces = false) {
  return excludeSpaces ? text.replace(/\s+/g, "").length : text.length;
}

function countWords(text) {
  const trimmed = text.trim();
  if (trimmed === "") return 0;
  return trimmed.split(/\s+/).length;
}

function countSentences(text) {
  const trimmed = text.trim();
  if (trimmed === "") return 0;
  const sentences = trimmed.split(/[.!?]+/);
  return sentences.filter((sentence) => sentence.trim() !== "").length;
}

function estimateReadingTime(wordCount, wordsPerMinute = 200) {
  if (wordCount === 0) return 0;
  const minutes = wordCount / wordsPerMinute;
  if (minutes < 1) return "<1";
  return Math.ceil(minutes);
}

function removeSpaces(text) {
  return text.replace(/\s+/g, "");
}

function getLetterDensity(text) {
  const lowerText = text.toLowerCase();
  const counts = {};
  for (let i = 97; i <= 122; i++) {
    counts[String.fromCharCode(i)] = 0;
  }
  for (const char of lowerText) {
    if (char >= "a" && char <= "z") {
      counts[char]++;
    }
  }
  return counts;
}

// LETTER DENSITY
const textInput = document.getElementById("text-input");
const showAllLettersBtn = document.getElementById("showAllLettersBtn");
let showingAll = false;

function updateLetterDensity() {
  const letterDensityEl = document.getElementById("letterDensity");
  letterDensityEl.innerHTML = "";

  const counts = getLetterDensity(textInput.value);
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const entriesToShow = showingAll ? entries : entries.slice(0, 5);

  const totalLetters = Object.values(counts).reduce(
    (sum, count) => sum + count,
    0
  );

  for (const [letter, count] of entriesToShow) {
    if (count === 0) continue;

    const li = document.createElement("li");
    li.className = "letter-item";

    const letterSpan = document.createElement("span");
    letterSpan.className = "letter";
    letterSpan.textContent = letter.toUpperCase();

    const barContainer = document.createElement("div");
    barContainer.className = "bar-container";

    const bar = document.createElement("div");
    bar.className = "bar";
    const widthPercent = totalLetters > 0 ? (count / totalLetters) * 100 : 0;
    bar.style.width = `${widthPercent}%`;

    barContainer.appendChild(bar);

    const percentSpan = document.createElement("span");
    percentSpan.className = "percent";
    const percentValue =
      totalLetters > 0 ? ((count / totalLetters) * 100).toFixed(1) : 0;
    percentSpan.textContent = `${count} (${percentValue}%)`;

    li.appendChild(letterSpan);
    li.appendChild(barContainer);
    li.appendChild(percentSpan);

    letterDensityEl.appendChild(li);
  }

  const nonZeroCount = entries.filter(([_, count]) => count > 0).length;
  showAllLettersBtn.style.display = nonZeroCount > 5 ? "inline-flex" : "none";
}

// Toggle all letters
const arrow = document.getElementById("arrow");

showAllLettersBtn.addEventListener("click", () => {
  showingAll = !showingAll;
  updateLetterDensity();

  showAllLettersBtn.textContent = showingAll ? "See less" : "See more";

  showAllLettersBtn.appendChild(arrow);

  arrow.style.transform = showingAll ? "rotate(180deg)" : "rotate(0deg)";
  arrow.style.transition = "transform 0.3s";
});

function enforceCharacterLimit(text, limit, excludeSpaces) {
  if (!limit || isNaN(limit)) return text;

  const workingText = excludeSpaces ? removeSpaces(text) : text;
  if (workingText.length <= limit) return text;

  if (excludeSpaces) {
    let count = 0;
    let result = "";
    for (const char of text) {
      if (char !== " ") count++;
      if (count > limit) break;
      result += char;
    }
    return result;
  } else {
    return text.slice(0, limit);
  }
}

// Update Stats
const excludeSpacesCheckbox = document.getElementById("exclude-spaces");

const limitInput = document.getElementById("limit-input");

function updateStats() {
  const rawText = textInput.value;
  const excludeSpaces = excludeSpacesCheckbox.checked;

  const limit = limitCheckbox.checked ? parseInt(limitInput.value) : null;

  const limitedText = enforceCharacterLimit(rawText, limit, excludeSpaces);

  if (limitedText !== rawText) {
    textInput.value = limitedText;
  }

  // Stats calculations
  const characterCount = countCharacters(limitedText, excludeSpaces);
  const wordCount = countWords(limitedText);
  const sentenceCount = countSentences(limitedText);
  const readingTime = estimateReadingTime(wordCount);

  // Elements
  const characterCountEl = document.getElementById("totalCharacters");
  const wordCountEl = document.getElementById("wordCount");
  const sentenceCountEl = document.getElementById("sentenceCount");
  const readingTimeEl = document.getElementById("readingTime");
  const startTypingEl = document.getElementById("startTyping");
  const letterDensityEl = document.getElementById("letterDensity");

  // Update numbers
  characterCountEl.textContent = String(characterCount).padStart(2, "0");
  wordCountEl.textContent = String(wordCount).padStart(2, "0");
  sentenceCountEl.textContent = String(sentenceCount).padStart(2, "0");

  // Reading time label
  let minuteLabel = "minutes";
  if (readingTime === 1 || readingTime === "<1") {
    minuteLabel = "minute";
  }
  readingTimeEl.textContent = `${readingTime} ${minuteLabel}`;

  if (limitedText.trim() === "") {
    startTypingEl.style.display = "block";
    letterDensityEl.style.display = "none";
  } else {
    startTypingEl.style.display = "none";
    letterDensityEl.style.display = "grid";
    updateLetterDensity();
  }

  const limitMessage = document.getElementById("limitMessage");

  if (limitCheckbox.checked && limitInput.value) {
    const limit = parseInt(limitInput.value, 10);

    if (characterCount >= limit) {
      textInput.classList.add("error");
      limitMessage.classList.remove("hidden");
    } else {
      textInput.classList.remove("error");
      limitMessage.classList.add("hidden");
    }
  } else {
    textInput.classList.remove("error");
    limitMessage.classList.add("hidden");
  }
}

// EVENT LISTENERS
const limitCheckbox = document.getElementById("set-limit");
const limitInputWrapper = document.getElementById("limit-input-wrapper");

limitCheckbox.addEventListener("change", () => {
  const isChecked = limitCheckbox.checked;

  limitInputWrapper.hidden = !isChecked;

  limitCheckbox.setAttribute("aria-expanded", isChecked);

  updateStats();
});

textInput.addEventListener("input", updateStats);
excludeSpacesCheckbox.addEventListener("change", updateStats);
document.getElementById("limit-input").addEventListener("input", updateStats);
