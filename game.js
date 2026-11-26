// Pure JavaScript game engine & DOM controller for «Los tiempos del pasado — Поле Чудес»

import {
  SECRET_WORD,
  SPANISH_ALPHABET,
  TENSES,
  SECTIONS,
  QUESTIONS,
  WHEEL_SECTORS,
} from './data.js';
import { READING_TEXTS, DAILY_EXPRESSIONS } from './readingData.js';
import { renderReadingView } from './readingView.js';
import {
  TENSE_DIALOGUES,
  PHONE_MARKET_DIALOGUES,
  PHONE_EXPRESSIONS,
} from './dialoguesData.js';
import { renderDialoguesView } from './dialoguesView.js';
import { sound } from './audio.js';
import { FortuneWheel } from './wheel.js';

const ICONS = {
  translate: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>`,
  check: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  cross: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  arrowRight: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
  arrowLeft: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>`,
  spin: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>`,
  volumeOn: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
  volumeOff: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`,
  lock: `<svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
  unlock: `<svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>`,
  trophy: `<svg class="w-6 h-6 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>`,
  eye: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`,
  eyeOff: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>`,
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeSpanish(word) {
  return word
    .trim()
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function fillSentence(esSentence, filledText, statusClass) {
  const parts = esSentence.split('___');
  if (!filledText) {
    return parts
      .map((part) => escapeHtml(part))
      .join(
        `<span class="inline-block min-w-[5.2rem] border-b-[3px] border-blue-500 mx-1.5 px-2 text-center text-blue-700 font-bold align-baseline">&nbsp;&nbsp;&nbsp;&nbsp;</span>`
      );
  }
  const tokens = filledText.split('/').map((s) => s.trim());
  let out = '';
  for (let i = 0; i < parts.length; i++) {
    out += escapeHtml(parts[i]);
    if (i < parts.length - 1) {
      const token = tokens[i] || tokens[0];
      out += `<span class="inline-block mx-1.5 px-2.5 py-0.5 rounded-lg font-extrabold ${statusClass}">${escapeHtml(
        token
      )}</span>`;
    }
  }
  return out;
}

export function mountGame(rootEl) {
  const state = {
    view: 'game', // 'game' | 'reading' | 'dialogues' | 'rules' | 'answers'
    activeReadingId: 'partido',
    activeDialogueTab: 'tenses',
    activeTenseDialogueId: 'presente',
    activePhoneDialogueId: 'amigos',
    currentIndex: 0,
    phase: 'ANSWERING',
    answers: {},
    guessedLetters: new Set(),
    wordSolved: false,
    victoryBannerDismissed: false,
    wordGuessOpen: false,
    wordGuessError: '',
    lastLetterFeedback: null,
    score: 0,
    streak: 0,
    currentSector: WHEEL_SECTORS[0],
    wheelSpunThisTurn: false,
    muted: false,
    revealedTranslations: new Set(),
    revealedReadingAnswers: new Set(),
    answersSheetRevealed: false,
  };

  let wheelInstance = null;

  rootEl.innerHTML = `
    <div class="min-h-screen flex flex-col bg-[#EDF2F7] text-slate-900">
      <!-- Top Bar (Strict 3-Zone Contract) -->
      <header class="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-6">
          <button
            type="button"
            data-action="nav"
            data-view="game"
            class="font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#0B2240] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded"
          >
            Los tiempos del pasado
          </button>

          <nav class="flex items-center gap-3 sm:gap-6 text-sm sm:text-[15px] font-semibold overflow-x-auto" aria-label="Հիմնական նավիգացիա">
            <button type="button" data-action="nav" data-view="game" data-nav-link="game" class="whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer">
              Խաղ
            </button>
            <button type="button" data-action="nav" data-view="reading" data-nav-link="reading" class="whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer">
              Ընթերցանություն
            </button>
            <button type="button" data-action="nav" data-view="dialogues" data-nav-link="dialogues" class="whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer">
              Երկխոսություններ
            </button>
            <button type="button" data-action="nav" data-view="rules" data-nav-link="rules" class="whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer">
              Կանոններ
            </button>
            <button type="button" data-action="nav" data-view="answers" data-nav-link="answers" class="whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer">
              Պատասխաններ
            </button>
          </nav>

          <div class="shrink-0">
            <button
              type="button"
              data-action="reset-game"
              class="px-4 py-2 text-xs sm:text-sm font-bold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] active:scale-[0.98] rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              Նոր խաղ
            </button>
          </div>
        </div>
      </header>

      <!-- Vibrant «Поле Чудес» Game Show Stage -->
      <section id="game-stage" class="stage-backdrop text-slate-50 border-b-2 border-amber-400/40">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <!-- Left/Center: Secret Word Board -->
            <div class="lg:col-span-8 flex flex-col gap-5">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <div class="text-sm font-medium text-amber-200 tracking-wide">
                  <span>Հրաշքների դաշտ · Поле чудес</span>
                  <span aria-hidden="true" class="mx-2 text-slate-400">·</span>
                  <span class="text-white">Գաղտնի բառը (7 տառ)</span>
                </div>
                <div id="stage-hud" class="flex items-center gap-4 text-sm text-white"></div>
              </div>

              <!-- Clickable Spanish Riddle / Clue -->
              <div id="stage-clue"></div>

              <!-- 7 Persistent 3D Flip Tiles -->
              <div id="secret-board" class="grid grid-cols-7 gap-2.5 sm:gap-3.5 max-w-xl" role="group" aria-label="Գաղտնի բառի տախտակ">
                ${SECRET_WORD.letters
                  .map(
                    (_, i) => `
                  <div class="tile-scene aspect-[4/5] w-full" data-tile-index="${i}">
                    <div class="tile-inner">
                      <div class="tile-face rounded-xl bg-gradient-to-b from-[#173963] to-[#0E2442] border-2 border-amber-400/70 flex flex-col items-center justify-center shadow-lg">
                        <span class="font-mono-num text-xs sm:text-sm text-amber-300 font-bold">${i + 1}</span>
                      </div>
                      <div class="tile-face tile-front rounded-xl bg-gradient-to-b from-[#FFFDF5] to-[#FEF3C7] border-2 border-amber-400 flex items-center justify-center shadow-[0_6px_20px_rgba(245,158,11,0.35)]">
                        <span class="tile-letter font-display text-3xl sm:text-4xl font-extrabold text-[#0B1E38] select-none"></span>
                      </div>
                    </div>
                  </div>
                `
                  )
                  .join('')}
              </div>

              <!-- Stage Controls & Full Word Guess -->
              <div id="stage-actions" class="flex flex-wrap items-center gap-3 pt-1"></div>
              <div id="word-guess-drawer"></div>
            </div>

            <!-- Right: HTML5 Canvas Spinning Drum -->
            <div class="lg:col-span-4 flex flex-col items-center justify-center gap-3.5 lg:border-l lg:border-white/15 lg:pl-8">
              <div class="relative flex items-center justify-center drop-shadow-[0_10px_24px_rgba(0,0,0,0.45)]">
                <canvas id="fortune-wheel" aria-label="Հրաշքների դաշտի անիվ"></canvas>
              </div>
              <div class="flex items-center gap-3">
                <button
                  type="button"
                  id="spin-wheel-btn"
                  data-action="spin-wheel"
                  class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 active:scale-[0.98] text-[#0B192C] font-bold text-sm sm:text-[15px] transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
                >
                  ${ICONS.spin}
                  <span>Պտտել անիվը · Girar</span>
                </button>
              </div>
              <p id="wheel-sector-note" class="text-sm text-amber-200 text-center font-mono-num font-semibold"></p>
            </div>
          </div>

          <!-- Victory Slot -->
          <div id="victory-slot"></div>
        </div>
      </section>

      <!-- Main Dynamic View Area -->
      <main id="main-view" class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8"></main>

      <!-- Clean Minimal Footer -->
      <footer class="border-t border-slate-200 bg-white mt-auto">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
          <span class="font-medium">Los tiempos del pasado — Անցյալ ժամանակներ · Հայերեն ↔ Español</span>
          <span>Սեղմիր ցանկացած իսպաներեն տեքստի վրա՝ հայերեն թարգմանությունը բացելու համար</span>
        </div>
      </footer>
    </div>
  `;

  const wheelCanvas = rootEl.querySelector('#fortune-wheel');
  wheelInstance = new FortuneWheel(wheelCanvas, (sector) => {
    state.currentSector = sector;
    state.wheelSpunThisTurn = true;
    renderStageDynamic();
  });

  function isWordCompletelyRevealed() {
    return SECRET_WORD.letters.every((ch) => state.guessedLetters.has(ch));
  }

  function getStats() {
    const entries = Object.values(state.answers);
    const answeredCount = entries.length;
    const correctCount = entries.filter((a) => a.isCorrect).length;
    const wrongCount = entries.filter((a) => !a.isCorrect).length;
    return { answeredCount, correctCount, wrongCount, total: QUESTIONS.length };
  }

  function getNextUnansweredIndex(fromIndex) {
    for (let i = fromIndex + 1; i < QUESTIONS.length; i++) {
      if (!state.answers[QUESTIONS[i].id]) return i;
    }
    for (let i = 0; i < fromIndex; i++) {
      if (!state.answers[QUESTIONS[i].id]) return i;
    }
    if (fromIndex + 1 < QUESTIONS.length) return fromIndex + 1;
    return fromIndex;
  }

  function syncPhaseForQuestion(qIndex) {
    const q = QUESTIONS[qIndex];
    const record = state.answers[q.id];
    state.lastLetterFeedback = null;
    if (!record) {
      state.phase = 'ANSWERING';
    } else if (record.isCorrect) {
      state.phase = 'POST_LETTER';
    } else {
      state.phase = 'WRONG_CONTINUE';
    }
  }

  function renderNav() {
    const navButtons = rootEl.querySelectorAll('[data-nav-link]');
    navButtons.forEach((btn) => {
      const target = btn.getAttribute('data-nav-link');
      const active = state.view === target;
      btn.className = active
        ? 'whitespace-nowrap shrink-0 py-1 border-b-2 border-[#1D4ED8] text-[#1D4ED8] font-bold transition-colors cursor-pointer'
        : 'whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent text-slate-600 hover:text-slate-950 transition-colors cursor-pointer';
    });

    const stage = rootEl.querySelector('#game-stage');
    if (stage) {
      stage.classList.toggle('hidden', state.view !== 'game');
    }
  }

  function renderBoardTiles() {
    const tiles = rootEl.querySelectorAll('#secret-board [data-tile-index]');
    tiles.forEach((tileEl) => {
      const idx = Number(tileEl.getAttribute('data-tile-index'));
      const rawLetter = SECRET_WORD.letters[idx];
      const displayLetter = state.wordSolved
        ? SECRET_WORD.displayLetters[idx]
        : rawLetter;
      const revealed = state.wordSolved || state.guessedLetters.has(rawLetter);
      const inner = tileEl.querySelector('.tile-inner');
      const letterSpan = tileEl.querySelector('.tile-letter');

      if (letterSpan) {
        letterSpan.textContent = revealed ? displayLetter : '';
      }
      if (inner) {
        inner.classList.toggle('is-flipped', revealed);
      }
    });
  }

  function renderStageDynamic() {
    const stats = getStats();

    const hudEl = rootEl.querySelector('#stage-hud');
    if (hudEl) {
      hudEl.innerHTML = `
        <span class="font-mono-num">Միավոր · <strong class="text-amber-300 text-base">${state.score}</strong></span>
        <span aria-hidden="true" class="text-slate-500">·</span>
        <span class="font-mono-num">Ճիշտ · <strong class="text-emerald-300 text-base">${stats.correctCount}</strong>/${stats.total}</span>
        <button
          type="button"
          data-action="toggle-mute"
          aria-label="${state.muted ? 'Միացնել ձայնը' : 'Անջատել ձայնը'}"
          title="${state.muted ? 'Միացնել ձայնը' : 'Անջատել ձայնը'}"
          class="p-1.5 rounded-lg text-slate-200 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
        >
          ${state.muted ? ICONS.volumeOff : ICONS.volumeOn}
        </button>
      `;
    }

    const clueEl = rootEl.querySelector('#stage-clue');
    const clueOpen = state.revealedTranslations.has('secret-clue');
    if (clueEl) {
      clueEl.innerHTML = `
        <div class="max-w-xl">
          <button
            type="button"
            data-action="toggle-translation"
            data-trans-key="secret-clue"
            class="group text-left w-full rounded-xl px-4 py-3 -mx-1 bg-white/8 hover:bg-white/12 border border-white/15 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <span class="inline-flex items-center gap-2 text-xs sm:text-sm text-amber-300 font-semibold mb-1">
              ${ICONS.translate}
              <span>Հուշում (սեղմիր՝ հայերեն թարգմանության համար)</span>
            </span>
            <p class="text-lg sm:text-xl text-white font-semibold leading-snug underline decoration-dotted decoration-amber-300/60 underline-offset-4 group-hover:decoration-amber-300">
              ${escapeHtml(SECRET_WORD.clueEs)}
            </p>
            ${
              clueOpen
                ? `<p class="mt-2.5 text-base text-amber-100 bg-black/25 rounded-lg px-3.5 py-2 font-medium animate-reveal">${escapeHtml(
                    SECRET_WORD.clueHy
                  )}</p>`
                : ''
            }
          </button>
        </div>
      `;
    }

    renderBoardTiles();

    const actionsEl = rootEl.querySelector('#stage-actions');
    const openedCount = SECRET_WORD.letters.filter(
      (ch) => state.wordSolved || state.guessedLetters.has(ch)
    ).length;

    if (actionsEl) {
      actionsEl.innerHTML = `
        <span class="text-sm text-slate-200 font-mono-num">
          Բացված տառեր · <strong class="text-white">${openedCount}</strong> / ${SECRET_WORD.letters.length}
        </span>
        ${
          !state.wordSolved
            ? `
          <span aria-hidden="true" class="text-slate-500">·</span>
          <button
            type="button"
            data-action="toggle-word-guess"
            class="text-sm font-bold text-amber-300 hover:text-amber-200 underline underline-offset-4 cursor-pointer whitespace-nowrap"
          >
            ${state.wordGuessOpen ? 'Փակել դաշտը' : 'Ասել ամբողջ բառը · Decir la palabra'}
          </button>
        `
            : `
          <span aria-hidden="true" class="text-slate-500">·</span>
          <span class="text-sm font-bold text-emerald-300">
            ${SECRET_WORD.display} — ${SECRET_WORD.translationHy}
          </span>
        `
        }
      `;
    }

    const guessDrawer = rootEl.querySelector('#word-guess-drawer');
    if (guessDrawer) {
      if (state.wordGuessOpen && !state.wordSolved) {
        guessDrawer.innerHTML = `
          <form data-action="submit-word-guess" class="mt-1 flex flex-wrap items-center gap-2.5 max-w-md animate-reveal">
            <input
              type="text"
              name="wordGuess"
              maxlength="12"
              autocomplete="off"
              placeholder="Գրիր իսպաներեն բառը..."
              class="flex-1 min-w-[200px] px-4 py-2.5 rounded-xl bg-[#143054] border-2 border-amber-400/70 text-white placeholder-slate-300 text-base font-bold tracking-wider uppercase focus:outline-none focus:ring-2 focus:ring-amber-300"
            />
            <button
              type="submit"
              class="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0B192C] font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              Ստուգել
            </button>
            ${
              state.wordGuessError
                ? `<p class="w-full text-sm text-rose-300 font-medium mt-1 animate-shake">${escapeHtml(
                    state.wordGuessError
                  )}</p>`
                : ''
            }
          </form>
        `;
      } else {
        guessDrawer.innerHTML = '';
      }
    }

    const sectorNote = rootEl.querySelector('#wheel-sector-note');
    if (sectorNote) {
      const sec = state.currentSector;
      sectorNote.textContent =
        sec.multiplier === 2
          ? 'Ակտիվ հատված · ×2 կրկնապատկում'
          : `Ակտիվ հատված · +${sec.points} միավոր տառի համար`;
    }

    const victoryEl = rootEl.querySelector('#victory-slot');
    if (victoryEl) {
      if (state.wordSolved && !state.victoryBannerDismissed) {
        victoryEl.innerHTML = `
          <div class="mt-6 rounded-2xl bg-emerald-900/90 border-2 border-emerald-400 px-5 py-4 flex flex-wrap items-center justify-between gap-4 animate-reveal shadow-lg">
            <div class="flex items-start gap-3">
              <div class="mt-0.5 text-amber-300">${ICONS.trophy}</div>
              <div>
                <h2 class="font-display text-xl sm:text-2xl font-extrabold text-white">
                  Շնորհավորում ենք։ Բառը բացված է — ${SECRET_WORD.display}
                </h2>
                <p class="text-base text-emerald-100 mt-0.5">
                  ${SECRET_WORD.display} = <strong>${SECRET_WORD.translationHy}</strong> · Ընդհանուր միավոր՝ <span class="font-mono-num font-bold">${state.score}</span>
                </p>
              </div>
            </div>
            <div class="flex items-center gap-3">
              ${
                stats.answeredCount < stats.total
                  ? `
                <button
                  type="button"
                  data-action="dismiss-victory"
                  class="px-4 py-2.5 rounded-xl bg-white text-[#0D1E32] hover:bg-slate-100 font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  Շարունակել հարցերը (${stats.total - stats.answeredCount})
                </button>
              `
                  : ''
              }
              <button
                type="button"
                data-action="reset-game"
                class="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0B192C] font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Խաղալ նորից
              </button>
            </div>
          </div>
        `;
      } else {
        victoryEl.innerHTML = '';
      }
    }
  }

  function renderGameView() {
    const q = QUESTIONS[state.currentIndex];
    const section = SECTIONS.find((s) => s.id === q.sectionId);
    const tense = TENSES[q.tenseId];
    const record = state.answers[q.id];
    const stats = getStats();
    const qTransOpen = state.revealedTranslations.has(`q-${q.id}`);
    const secTransOpen = state.revealedTranslations.has(`sec-${section.id}`);

    const correctOpt = q.options.find((o) => o.key === q.correct);
    const filledWord = record
      ? record.isCorrect
        ? correctOpt.text
        : q.options.find((o) => o.key === record.selected)?.text
      : null;

    const blankBadgeStyle = record
      ? record.isCorrect
        ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
        : 'bg-rose-100 text-rose-900 border border-rose-300 line-through decoration-rose-600'
      : '';

    const alphabetUnlocked = state.phase === 'PICKING_LETTER' && !state.wordSolved;

    const sectionTabsHtml = SECTIONS.map((sec) => {
      const secQuestions = QUESTIONS.filter((item) => item.sectionId === sec.id);
      const secDone = secQuestions.filter((item) => Boolean(state.answers[item.id])).length;
      const isActive = q.sectionId === sec.id;
      return `
        <button
          type="button"
          data-action="jump-section"
          data-section-id="${sec.id}"
          class="px-3.5 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
            isActive
              ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white shadow-sm'
              : 'bg-white text-slate-700 border-slate-200 hover:text-slate-950 hover:border-blue-400'
          }"
        >
          ${escapeHtml(sec.titleEs)} <span class="font-mono-num opacity-80 ml-1">${secDone}/${secQuestions.length}</span>
        </button>
      `;
    }).join('');

    const optionsHtml = q.options
      .map((opt, idx) => {
        const isSelected = record && record.selected === opt.key;
        const isRightOption = opt.key === q.correct;
        const optTransKey = `opt-${q.id}-${opt.key}`;
        const optTransOpen = state.revealedTranslations.has(optTransKey);

        let btnClasses =
          'bg-white border-slate-300/90 hover:border-[#1D4ED8] hover:bg-blue-50/50 text-slate-950 shadow-xs';
        let keyClasses = 'bg-slate-100 text-slate-800 border border-slate-200';
        let statusTag = '';

        if (record) {
          if (isRightOption) {
            btnClasses = 'bg-emerald-50 border-emerald-500 border-2 text-emerald-950';
            keyClasses = 'bg-emerald-600 text-white border border-emerald-600';
            statusTag = `<span class="inline-flex items-center gap-1 text-sm font-bold text-emerald-700">${ICONS.check} Ճիշտ</span>`;
          } else if (isSelected && !record.isCorrect) {
            btnClasses = 'bg-rose-50 border-rose-500 border-2 text-rose-950';
            keyClasses = 'bg-rose-600 text-white border border-rose-600';
            statusTag = `<span class="inline-flex items-center gap-1 text-sm font-bold text-rose-700">${ICONS.cross} Սխալ</span>`;
          } else {
            btnClasses = 'bg-slate-50 border-slate-200 text-slate-500';
            keyClasses = 'bg-slate-200/70 text-slate-500 border border-slate-200';
          }
        }

        return `
          <div class="relative flex flex-col">
            <div class="flex items-stretch gap-2.5">
              <button
                type="button"
                data-action="select-option"
                data-option-key="${opt.key}"
                ${record ? 'disabled' : ''}
                class="flex-1 min-h-[58px] px-4 py-3.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-all ${btnClasses} ${
                  record ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'
                } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <span class="flex items-center gap-3.5 min-w-0">
                  <span class="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold font-mono-num shrink-0 ${keyClasses}">
                    ${opt.key}
                  </span>
                  <span class="text-lg font-bold truncate">${escapeHtml(opt.text)}</span>
                </span>
                ${statusTag || `<span class="text-xs text-slate-400 font-mono-num shrink-0 hidden sm:inline">${idx + 1}</span>`}
              </button>

              <button
                type="button"
                data-action="toggle-translation"
                data-trans-key="${optTransKey}"
                title="Թարգմանել հայերեն"
                aria-label="Թարգմանել ${escapeHtml(opt.text)} հայերեն"
                class="px-3.5 rounded-xl border text-sm font-bold transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 ${
                  optTransOpen
                    ? 'bg-amber-100 border-amber-400 text-amber-950'
                    : 'bg-white border-slate-300/90 text-slate-700 hover:text-blue-800 hover:border-blue-400 hover:bg-blue-50/40'
                }"
              >
                ${ICONS.translate}
                <span>Հայ</span>
              </button>
            </div>
            ${
              optTransOpen
                ? `<div class="mt-2 ml-2 text-base text-slate-900 bg-amber-50 border border-amber-300 rounded-xl px-4 py-2 animate-reveal">
                    <span class="font-bold text-slate-950">${escapeHtml(opt.text)}</span>
                    <span aria-hidden="true" class="mx-2 text-amber-600">—</span>
                    <span class="font-medium text-[#1E3A5F]">${escapeHtml(opt.hy)}</span>
                  </div>`
                : ''
            }
          </div>
        `;
      })
      .join('');

    let feedbackHtml = '';
    if (record) {
      if (record.isCorrect) {
        const waitingForLetter = alphabetUnlocked;
        feedbackHtml = `
          <div class="mt-5 rounded-xl bg-emerald-50 border-2 border-emerald-400 px-5 py-4 animate-reveal">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2 text-emerald-950 font-bold text-base">
                <span class="text-emerald-600">${ICONS.check}</span>
                <span>Ճիշտ է · ¡Correcto!</span>
                <span aria-hidden="true" class="text-emerald-400">·</span>
                <span class="font-semibold text-emerald-800">${escapeHtml(tense.nameEs)}</span>
              </div>
              <span class="text-sm font-medium text-emerald-800">${escapeHtml(tense.nameHy)}</span>
            </div>
            ${
              waitingForLetter
                ? `<p class="mt-3 text-base font-bold text-amber-950 bg-amber-100 border border-amber-400 rounded-xl px-4 py-2.5">
                    Հիանալի է։ Այժմ ընտրի՛ր 1 տառ աջ կողմի իսպաներեն այբուբենից՝ գաղտնի բառը բացելու համար։
                  </p>`
                : ''
            }
          </div>
        `;
      } else {
        feedbackHtml = `
          <div class="mt-5 rounded-xl bg-rose-50 border-2 border-rose-300 px-5 py-4 animate-reveal">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2 text-rose-950 font-bold text-base">
                <span class="text-rose-600">${ICONS.cross}</span>
                <span>Սխալ պատասխան · Respuesta incorrecta</span>
              </div>
              <span class="text-sm font-semibold text-rose-800">${escapeHtml(tense.nameEs)}</span>
            </div>
            <p class="mt-2.5 text-base text-slate-900 leading-relaxed">
              Ճիշտ տարբերակը՝ <strong class="text-emerald-800">${escapeHtml(correctOpt.text)}</strong>
              <span class="text-slate-700">(${escapeHtml(correctOpt.hy)})</span> — ${escapeHtml(
                tense.nameHy
              )}։
            </p>
            <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
              <span class="text-sm font-medium text-slate-700">Ոչինչ, շարունակի՛ր խաղալ հաջորդ հարցով։</span>
              <button
                type="button"
                data-action="next-question"
                class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-sm sm:text-base transition-colors cursor-pointer whitespace-nowrap shadow-sm"
              >
                <span>Շարունակել խաղը · Continuar</span>
                ${ICONS.arrowRight}
              </button>
            </div>
          </div>
        `;
      }
    }

    const alphabetHtml = SPANISH_ALPHABET.map((letter) => {
      const tried = state.guessedLetters.has(letter);
      const inWord = SECRET_WORD.letters.includes(letter);

      let classes = '';
      let disabled = false;

      if (tried && inWord) {
        classes = 'bg-emerald-600 border-emerald-700 text-white shadow-sm';
        disabled = true;
      } else if (tried && !inWord) {
        classes = 'bg-rose-50 border-rose-200 text-rose-400 line-through';
        disabled = true;
      } else if (alphabetUnlocked) {
        classes =
          'bg-amber-50 border-amber-400 text-slate-950 hover:bg-amber-400 hover:border-amber-500 hover:text-slate-950 hover:-translate-y-0.5 shadow-sm cursor-pointer';
        disabled = false;
      } else {
        classes = 'bg-slate-100/80 border-slate-200 text-slate-400 cursor-not-allowed';
        disabled = true;
      }

      return `
        <button
          type="button"
          data-action="pick-letter"
          data-letter="${letter}"
          ${disabled ? 'disabled' : ''}
          aria-label="Տառ ${letter}"
          class="min-h-[46px] rounded-xl border-2 font-display text-lg font-extrabold transition-all flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${classes}"
        >
          ${letter}
        </button>
      `;
    }).join('');

    let letterNoticeHtml = '';
    if (state.lastLetterFeedback) {
      const fb = state.lastLetterFeedback;
      if (fb.found) {
        letterNoticeHtml = `
          <div class="mt-4 rounded-xl bg-emerald-50 border-2 border-emerald-400 px-4 py-3.5 animate-reveal">
            <div class="flex items-center gap-2 text-emerald-950 font-bold text-base">
              <span class="text-emerald-600">${ICONS.check}</span>
              <span>«${fb.letter}» տառը բացվեց ${fb.count} տեղում · +${fb.earned} միավոր</span>
            </div>
            <button
              type="button"
              data-action="next-question"
              class="mt-3 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-base transition-colors cursor-pointer shadow-sm"
            >
              <span>Հաջորդ հարցը · Siguiente pregunta</span>
              ${ICONS.arrowRight}
            </button>
          </div>
        `;
      } else {
        letterNoticeHtml = `
          <div class="mt-4 rounded-xl bg-amber-50 border-2 border-amber-400 px-4 py-3.5 animate-reveal">
            <div class="flex items-center gap-2 text-amber-950 font-bold text-base">
              <span class="text-amber-700">${ICONS.cross}</span>
              <span>«${fb.letter}» տառը բառի մեջ չկա · La letra no está</span>
            </div>
            <button
              type="button"
              data-action="next-question"
              class="mt-3 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-base transition-colors cursor-pointer shadow-sm"
            >
              <span>Շարունակել խաղը · Siguiente pregunta</span>
              ${ICONS.arrowRight}
            </button>
          </div>
        `;
      }
    } else if (state.phase === 'POST_LETTER' && record && record.isCorrect) {
      letterNoticeHtml = `
        <div class="mt-4">
          <button
            type="button"
            data-action="next-question"
            class="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-base transition-colors cursor-pointer shadow-sm"
          >
            <span>Հաջորդ հարցը · Siguiente pregunta</span>
            ${ICONS.arrowRight}
          </button>
        </div>
      `;
    }

    const allAnswered = stats.answeredCount === stats.total;
    const endOfDeckBanner = allAnswered
      ? `
        <div class="mb-6 rounded-2xl bg-white border-2 border-blue-200 p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div>
            <h2 class="font-display text-xl font-bold text-slate-950">
              Բոլոր 32 հարցերը ավարտված են · ¡32/32 completadas!
            </h2>
            <p class="text-base text-slate-700 mt-1">
              Ճիշտ պատասխաններ՝ <strong class="text-emerald-700 font-mono-num">${stats.correctCount}</strong> ·
              Սխալներ՝ <strong class="text-rose-700 font-mono-num">${stats.wrongCount}</strong> ·
              Միավոր՝ <strong class="text-slate-950 font-mono-num">${state.score}</strong>
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2.5">
            ${
              stats.wrongCount > 0 && !state.wordSolved
                ? `
              <button
                type="button"
                data-action="retry-wrong"
                class="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0B192C] font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Կրկնել սխալ հարցերը (${stats.wrongCount})
              </button>
            `
                : ''
            }
            <button
              type="button"
              data-action="nav"
              data-view="answers"
              class="px-4 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              Տեսնել պատասխանները
            </button>
          </div>
        </div>
      `
      : '';

    return `
      ${endOfDeckBanner}

      <!-- Section Switcher Strip -->
      <div class="flex items-center gap-2 overflow-x-auto pb-3 mb-5">
        ${sectionTabsHtml}
      </div>

      <!-- Two-Column Balanced Workspace -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- Left (7 cols): Question Card -->
        <div class="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-7 shadow-sm">
          <div class="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200/80">
            <div class="flex flex-wrap items-center gap-2 text-sm sm:text-base text-slate-600">
              <span class="font-mono-num font-bold text-[#1D4ED8]">Հարց ${q.id} / ${QUESTIONS.length}</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                data-action="toggle-translation"
                data-trans-key="sec-${section.id}"
                class="text-left font-semibold text-slate-800 hover:text-blue-700 underline decoration-dotted decoration-slate-400 underline-offset-4 cursor-pointer transition-colors"
                title="Սեղմիր՝ հայերեն թարգմանության համար"
              >
                ${escapeHtml(section.titleEs)}${
                  secTransOpen
                    ? ` <span class="text-blue-700">— ${escapeHtml(section.titleHy)}</span>`
                    : ''
                }
              </button>
            </div>

            <div class="flex items-center gap-1.5">
              <button
                type="button"
                data-action="prev-question"
                ${state.currentIndex === 0 ? 'disabled' : ''}
                aria-label="Նախորդ հարցը"
                class="p-2 rounded-lg text-slate-600 hover:text-slate-950 hover:bg-slate-100 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                ${ICONS.arrowLeft}
              </button>
              <button
                type="button"
                data-action="next-question-step"
                ${state.currentIndex === QUESTIONS.length - 1 ? 'disabled' : ''}
                aria-label="Հաջորդ հարցը"
                class="p-2 rounded-lg text-slate-600 hover:text-slate-950 hover:bg-slate-100 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                ${ICONS.arrowRight}
              </button>
            </div>
          </div>

          <!-- Clickable Spanish Sentence -->
          <div class="mt-5">
            <button
              type="button"
              data-action="toggle-translation"
              data-trans-key="q-${q.id}"
              class="group w-full text-left rounded-2xl p-5 bg-gradient-to-br from-blue-50/70 to-slate-50 hover:from-amber-50/80 hover:to-blue-50/40 border-2 border-blue-200/80 hover:border-amber-400 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <div class="flex items-center justify-between gap-2 text-xs sm:text-sm mb-2.5">
                <span class="inline-flex items-center gap-1.5 font-bold text-[#1D4ED8] group-hover:text-amber-800">
                  ${ICONS.translate}
                  <span>${
                    qTransOpen
                      ? 'Թաքցնել հայերեն թարգմանությունը'
                      : 'Սեղմիր իսպաներեն նախադասության վրա՝ հայերեն թարգմանության համար'
                  }</span>
                </span>
              </div>

              <p class="text-xl sm:text-2xl font-bold text-slate-950 leading-[1.5]">
                ${fillSentence(q.es, filledWord, blankBadgeStyle)}
              </p>

              ${
                qTransOpen
                  ? `<p class="mt-4 pt-3.5 border-t border-amber-300/80 text-lg text-[#0F294A] font-semibold leading-relaxed animate-reveal">
                      ${escapeHtml(q.hy)}
                    </p>`
                  : ''
              }
            </button>
          </div>

          <!-- Answer Options (A, B, C, D) -->
          <div class="mt-5 grid grid-cols-1 gap-3">
            ${optionsHtml}
          </div>

          <!-- Post-Answer Feedback -->
          ${feedbackHtml}
        </div>

        <!-- Right (5 cols): Interactive Spanish Alphabet Panel -->
        <aside class="lg:col-span-5 bg-white rounded-2xl border-2 p-5 sm:p-6 transition-all ${
          alphabetUnlocked
            ? 'border-amber-400 shadow-[0_0_0_4px_rgba(245,158,11,0.18)]'
            : 'border-slate-200/90 shadow-sm'
        }">
          <div class="flex items-start justify-between gap-3 pb-4 border-b border-slate-200/80">
            <div>
              <h2 class="font-display text-xl font-bold text-slate-950">
                Իսպաներեն այբուբեն · Alfabeto
              </h2>
              <p class="text-sm sm:text-[15px] mt-1 leading-snug ${
                alphabetUnlocked ? 'text-amber-800 font-bold' : 'text-slate-600'
              }">
                ${
                  state.wordSolved
                    ? 'Գաղտնի բառը արդեն գուշակված է — CAPITÁN'
                    : alphabetUnlocked
                    ? 'Քո քայլն է։ Ընտրի՛ր 1 տառ՝ գաղտնի բառը բացելու համար։'
                    : 'Ճիշտ պատասխանիր հարցին՝ տառ ընտրելու իրավունք ստանալու համար։'
                }
              </p>
            </div>
            <div class="mt-0.5 ${
              alphabetUnlocked ? 'text-amber-500' : 'text-slate-400'
            }">
              ${alphabetUnlocked ? ICONS.unlock : ICONS.lock}
            </div>
          </div>

          <div class="mt-4 grid grid-cols-6 sm:grid-cols-7 gap-2" role="group" aria-label="Իսպաներեն այբուբենի տառեր">
            ${alphabetHtml}
          </div>

          ${letterNoticeHtml}

          <!-- Quick Progress Strip for 32 Questions -->
          <div class="mt-6 pt-4 border-t border-slate-200/80">
            <div class="flex items-center justify-between text-sm text-slate-600 font-medium mb-2.5">
              <span>Առաջադրանքների ընթացք</span>
              <span class="font-mono-num font-bold text-slate-900">${stats.answeredCount} / ${stats.total}</span>
            </div>
            <div class="grid grid-cols-16 gap-1.5">
              ${QUESTIONS.map((item, idx) => {
                const rec = state.answers[item.id];
                const isCurr = idx === state.currentIndex;
                let dotClass = 'bg-slate-200 hover:bg-slate-300';
                if (rec) {
                  dotClass = rec.isCorrect ? 'bg-emerald-500' : 'bg-rose-500';
                }
                if (isCurr) {
                  dotClass += ' ring-2 ring-[#1D4ED8] ring-offset-1';
                }
                return `
                  <button
                    type="button"
                    data-action="jump-question"
                    data-q-index="${idx}"
                    title="Հարց ${item.id}"
                    aria-label="Անցնել հարց ${item.id}-ին"
                    class="h-3 rounded-sm transition-all cursor-pointer ${dotClass}"
                  ></button>
                `;
              }).join('')}
            </div>
          </div>
        </aside>
      </div>
    `;
  }

  function renderRulesView() {
    const tenseList = [
      TENSES.perfecto,
      TENSES.indefinido,
      TENSES.imperfecto,
      TENSES.pluscuamperfecto,
    ];

    return `
      <div class="max-w-4xl mx-auto">
        <div class="mb-6">
          <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
            Los tiempos del pasado — Անցյալ ժամանակներ
          </h1>
          <p class="text-base text-slate-700 mt-1.5">
            Սեղմիր ցանկացած իսպաներեն ժամանակաձևի կամ բառի վրա՝ հայերեն բացատրությունն ու թարգմանությունը տեսնելու համար։
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          ${tenseList
            .map((t) => {
              const cardKey = `rule-${t.id}`;
              const open = state.revealedTranslations.has(cardKey);
              return `
                <div class="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-sm">
                  <div>
                    <button
                      type="button"
                      data-action="toggle-translation"
                      data-trans-key="${cardKey}"
                      class="w-full text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
                    >
                      <div class="flex items-center justify-between gap-2">
                        <h2 class="font-display text-xl font-bold text-slate-950 group-hover:text-blue-700 transition-colors">
                          ${escapeHtml(t.nameEs)}
                        </h2>
                        <span class="text-blue-700">${ICONS.translate}</span>
                      </div>
                      <p class="font-mono-num text-base font-bold text-amber-700 mt-1">
                        ${escapeHtml(t.exampleEs)}
                      </p>
                      <p class="text-base text-slate-700 mt-2 leading-relaxed underline decoration-dotted decoration-slate-300 underline-offset-4">
                        ${escapeHtml(t.usageEs)}
                      </p>

                      ${
                        open
                          ? `<div class="mt-3 rounded-xl bg-blue-50 border border-blue-200 p-4 text-base text-slate-900 animate-reveal">
                              <p class="font-bold text-[#0F294A]">${escapeHtml(t.nameHy)} — «${escapeHtml(
                              t.exampleHy
                            )}»</p>
                              <p class="mt-1 text-slate-800 leading-relaxed">${escapeHtml(t.usageHy)}</p>
                            </div>`
                          : `<p class="mt-2.5 text-xs font-semibold text-blue-700">Սեղմիր՝ հայերեն բացատրության համար</p>`
                      }
                    </button>
                  </div>

                  <div class="pt-3 border-t border-slate-200/80">
                    <p class="text-xs font-semibold text-slate-500 mb-2">Բանալի բառեր · Marcadores (սեղմիր թարգմանելու համար)</p>
                    <div class="flex flex-wrap gap-2">
                      ${t.markers
                        .map((m, idx) => {
                          const mkKey = `mk-${t.id}-${idx}`;
                          const mkOpen = state.revealedTranslations.has(mkKey);
                          return `
                            <button
                              type="button"
                              data-action="toggle-translation"
                              data-trans-key="${mkKey}"
                              class="px-3 py-1.5 rounded-lg border text-sm font-semibold transition-colors cursor-pointer ${
                                mkOpen
                                  ? 'bg-amber-100 border-amber-400 text-amber-950'
                                  : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-blue-400'
                              }"
                            >
                              ${escapeHtml(m.es)}${
                                mkOpen
                                  ? ` <span class="text-blue-800">— ${escapeHtml(m.hy)}</span>`
                                  : ''
                              }
                            </button>
                          `;
                        })
                        .join('')}
                    </div>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>

        <div class="mt-8 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 class="font-display text-xl font-bold text-slate-950">Ինչպե՞ս խաղալ «Հրաշքների դաշտ»</h3>
          <ol class="mt-3 space-y-2.5 text-base text-slate-800 list-decimal list-inside leading-relaxed">
            <li>Կարդա իսպաներեն նախադասությունը։ Եթե ուզում ես տեսնել հայերեն թարգմանությունը՝ ուղղակի սեղմիր նախադասության վրա։</li>
            <li>Ցանկության դեպքում պտտիր անիվը՝ տառի համար ավելի շատ միավորներ կամ ×2 շահելու համար։</li>
            <li>Ընտրիր ճիշտ անցյալ ժամանակաձևը (A, B, C կամ D)։</li>
            <li>Եթե պատասխանդ <strong>ճիշտ է</strong>, ապա բացվում է իսպաներեն այբուբենը, և դու ինքդ ընտրում ես տառ՝ գաղտնի բառը բացելու համար։</li>
            <li>Եթե պատասխանդ <strong>սխալ է</strong>, խաղը չի ավարտվում. տեսնում ես ճիշտ տարբերակը և շարունակում խաղալ հաջորդ հարցով։</li>
          </ol>
          <div class="mt-5">
            <button
              type="button"
              data-action="nav"
              data-view="game"
              class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-sm sm:text-base transition-colors cursor-pointer"
            >
              <span>Վերադառնալ խաղին</span>
              ${ICONS.arrowRight}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function renderAnswersView() {
    const stats = getStats();
    const showList = state.answersSheetRevealed;

    return `
      <div class="max-w-4xl mx-auto">
        <div class="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
              Respuestas — Պատասխաններ
            </h1>
            <p class="text-base text-slate-700 mt-1">
              Սկզբում կատարի՛ր բոլոր առաջադրանքները, այնուհետև ստուգի՛ր պատասխանները։
            </p>
            <p class="text-sm text-slate-600 mt-1 font-mono-num font-semibold">
              Կատարված է՝ ${stats.answeredCount} / ${stats.total} · Ճիշտ՝ ${stats.correctCount} · Սխալ՝ ${stats.wrongCount}
            </p>
          </div>

          <button
            type="button"
            data-action="toggle-answers-sheet"
            class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              showList
                ? 'bg-slate-200 hover:bg-slate-300 text-slate-900'
                : 'bg-[#1D4ED8] hover:bg-[#1E40AF] text-white'
            }"
          >
            ${showList ? ICONS.eyeOff : ICONS.eye}
            <span>${showList ? 'Թաքցնել պատասխանները' : 'Ցույց տալ'}</span>
          </button>
        </div>

        ${
          !showList
            ? `
          <div class="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-sm">
            <p class="text-lg text-slate-800 max-w-lg mx-auto leading-relaxed">
              Սկզբում կատարի՛ր բոլոր առաջադրանքները խաղի մեջ, կամ սեղմիր <strong>«Ցույց տալ»</strong> կոճակը՝ բոլոր 32 ճիշտ պատասխանները ստուգելու համար։
            </p>
            <div class="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                data-action="nav"
                data-view="game"
                class="px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-sm sm:text-base transition-colors cursor-pointer"
              >
                Շարունակել խաղը
              </button>
              <button
                type="button"
                data-action="toggle-answers-sheet"
                class="px-5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-900 font-bold text-sm sm:text-base transition-colors cursor-pointer"
              >
                Ցույց տալ պատասխանները
              </button>
            </div>
          </div>
        `
            : `
          <div class="space-y-6">
            ${SECTIONS.map((sec) => {
              const secQs = QUESTIONS.filter((item) => item.sectionId === sec.id);
              return `
                <section class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                  <div class="px-5 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
                    <h2 class="font-display font-bold text-slate-950 text-lg">
                      ${escapeHtml(sec.titleEs)} <span class="font-medium text-slate-600">— ${escapeHtml(sec.titleHy)}</span>
                    </h2>
                  </div>
                  <div class="divide-y divide-slate-200/70">
                    ${secQs
                      .map((item) => {
                        const rightOpt = item.options.find((o) => o.key === item.correct);
                        const rec = state.answers[item.id];
                        const transKey = `ans-${item.id}`;
                        const isOpen = state.revealedTranslations.has(transKey);
                        const tense = TENSES[item.tenseId];

                        let userStatus = `<span class="text-xs text-slate-400">Չպատասխանված</span>`;
                        if (rec) {
                          userStatus = rec.isCorrect
                            ? `<span class="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">${ICONS.check} Ճիշտ</span>`
                            : `<span class="inline-flex items-center gap-1 text-xs font-bold text-rose-700">${ICONS.cross} Ընտրել էիր ${rec.selected}</span>`;
                        }

                        return `
                          <div class="px-5 py-4 hover:bg-slate-50/80 transition-colors">
                            <div class="flex flex-wrap items-start justify-between gap-3">
                              <button
                                type="button"
                                data-action="toggle-translation"
                                data-trans-key="${transKey}"
                                class="flex-1 min-w-[240px] text-left cursor-pointer group"
                              >
                                <div class="text-base sm:text-lg text-slate-950 font-medium leading-snug">
                                  <span class="font-mono-num text-sm font-bold text-blue-700 mr-2">${item.id}.</span>
                                  ${fillSentence(item.es, rightOpt.text, 'bg-emerald-100 text-emerald-950')}
                                </div>
                                ${
                                  isOpen
                                    ? `<p class="mt-2 text-base font-medium text-[#1E40AF] animate-reveal">${escapeHtml(
                                        item.hy
                                      )}</p>`
                                    : `<span class="inline-flex items-center gap-1 mt-1.5 text-xs font-semibold text-slate-500 group-hover:text-blue-700 transition-colors">
                                        ${ICONS.translate} Սեղմիր՝ հայերեն թարգմանության համար
                                      </span>`
                                }
                              </button>
                              <div class="flex flex-col items-end gap-1 shrink-0">
                                <span class="font-mono-num text-sm font-bold text-slate-900">
                                  ${item.correct}) ${escapeHtml(rightOpt.text)}
                                </span>
                                <span class="text-xs text-slate-600">${escapeHtml(tense.nameEs)}</span>
                                ${userStatus}
                              </div>
                            </div>
                          </div>
                        `;
                      })
                      .join('')}
                  </div>
                </section>
              `;
            }).join('')}
          </div>
        `
        }
      </div>
    `;
  }

  function renderMain() {
    const mainEl = rootEl.querySelector('#main-view');
    if (!mainEl) return;

    if (state.view === 'game') {
      mainEl.innerHTML = renderGameView();
    } else if (state.view === 'reading') {
      mainEl.innerHTML = renderReadingView(state);
    } else if (state.view === 'dialogues') {
      mainEl.innerHTML = renderDialoguesView(state);
    } else if (state.view === 'rules') {
      mainEl.innerHTML = renderRulesView();
    } else {
      mainEl.innerHTML = renderAnswersView();
    }
  }

  function renderAll() {
    renderNav();
    if (state.view === 'game') {
      renderStageDynamic();
    }
    renderMain();
  }

  function handleSelectOption(optionKey) {
    const q = QUESTIONS[state.currentIndex];
    if (state.answers[q.id]) return;

    const isCorrect = optionKey === q.correct;
    state.answers[q.id] = { selected: optionKey, isCorrect };
    state.lastLetterFeedback = null;

    if (isCorrect) {
      sound.correct();
      state.score += 50;
      state.streak += 1;
      state.phase = state.wordSolved ? 'POST_LETTER' : 'PICKING_LETTER';
    } else {
      sound.wrong();
      state.streak = 0;
      state.phase = 'WRONG_CONTINUE';
    }

    renderStageDynamic();
    renderMain();
  }

  function handlePickLetter(letter) {
    if (state.phase !== 'PICKING_LETTER' || state.wordSolved) return;
    if (state.guessedLetters.has(letter)) return;

    state.guessedLetters.add(letter);
    const matches = SECRET_WORD.letters.filter((ch) => ch === letter).length;

    if (matches > 0) {
      let earned = 0;
      if (state.currentSector.multiplier === 2) {
        earned = Math.max(state.score, 250);
        state.score += earned;
      } else {
        earned = state.currentSector.points * matches;
        state.score += earned;
      }

      const solvedNow = isWordCompletelyRevealed();
      if (solvedNow) {
        state.wordSolved = true;
        state.victoryBannerDismissed = false;
        sound.victory();
      } else {
        sound.letterHit();
      }

      state.lastLetterFeedback = { letter, found: true, count: matches, earned };
    } else {
      sound.letterMiss();
      state.lastLetterFeedback = { letter, found: false, count: 0, earned: 0 };
    }

    state.phase = 'POST_LETTER';
    renderStageDynamic();
    renderMain();
  }

  function handleNextQuestion() {
    sound.click();
    const nextIdx = getNextUnansweredIndex(state.currentIndex);
    state.currentIndex = nextIdx;
    state.wheelSpunThisTurn = false;
    syncPhaseForQuestion(nextIdx);
    renderStageDynamic();
    renderMain();
  }

  function handleResetGame() {
    sound.click();
    state.view = 'game';
    state.currentIndex = 0;
    state.phase = 'ANSWERING';
    state.answers = {};
    state.guessedLetters = new Set();
    state.wordSolved = false;
    state.victoryBannerDismissed = false;
    state.wordGuessOpen = false;
    state.wordGuessError = '';
    state.lastLetterFeedback = null;
    state.score = 0;
    state.streak = 0;
    state.wheelSpunThisTurn = false;
    state.revealedTranslations = new Set();
    state.revealedReadingAnswers = new Set();
    state.answersSheetRevealed = false;
    renderAll();
  }

  function handleRetryWrong() {
    sound.click();
    let firstWrongIdx = -1;
    QUESTIONS.forEach((q, idx) => {
      const rec = state.answers[q.id];
      if (rec && !rec.isCorrect) {
        delete state.answers[q.id];
        if (firstWrongIdx === -1) firstWrongIdx = idx;
      }
    });
    if (firstWrongIdx !== -1) {
      state.currentIndex = firstWrongIdx;
      syncPhaseForQuestion(firstWrongIdx);
    }
    renderAll();
  }

  function onClick(e) {
    const target = e.target.closest('[data-action]');
    if (!target) return;

    const action = target.getAttribute('data-action');

    switch (action) {
      case 'nav': {
        const nextView = target.getAttribute('data-view');
        if (nextView && nextView !== state.view) {
          sound.click();
          state.view = nextView;
          renderAll();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        break;
      }
      case 'reset-game': {
        handleResetGame();
        break;
      }
      case 'spin-wheel': {
        if (wheelInstance) {
          wheelInstance.spin();
        }
        break;
      }
      case 'toggle-mute': {
        state.muted = sound.toggleMute();
        renderStageDynamic();
        break;
      }
      case 'toggle-translation': {
        const key = target.getAttribute('data-trans-key');
        if (!key) break;
        sound.click();
        if (state.revealedTranslations.has(key)) {
          state.revealedTranslations.delete(key);
        } else {
          state.revealedTranslations.add(key);
        }
        if (key === 'secret-clue') {
          renderStageDynamic();
        } else {
          renderMain();
        }
        break;
      }
      case 'select-reading': {
        const readingId = target.getAttribute('data-reading-id');
        if (readingId && readingId !== state.activeReadingId) {
          sound.click();
          state.activeReadingId = readingId;
          renderMain();
        }
        break;
      }
      case 'toggle-reading-answer': {
        const ansKey = target.getAttribute('data-answer-key');
        if (!ansKey) break;
        sound.click();
        if (state.revealedReadingAnswers.has(ansKey)) {
          state.revealedReadingAnswers.delete(ansKey);
        } else {
          state.revealedReadingAnswers.add(ansKey);
        }
        renderMain();
        break;
      }
      case 'toggle-all-story-paras': {
        const storyId = target.getAttribute('data-story-id');
        const story = READING_TEXTS.find((s) => s.id === storyId);
        if (!story) break;
        sound.click();
        const keys = story.paragraphs.map((_, idx) => `rp-${story.id}-${idx}`);
        const allOpen = keys.every((k) => state.revealedTranslations.has(k));
        keys.forEach((k) => {
          if (allOpen) state.revealedTranslations.delete(k);
          else state.revealedTranslations.add(k);
        });
        renderMain();
        break;
      }
      case 'toggle-all-qa-answers': {
        const storyId = target.getAttribute('data-story-id');
        const gIdx = Number(target.getAttribute('data-group-idx'));
        const story = READING_TEXTS.find((s) => s.id === storyId);
        if (!story || !story.qaGroups[gIdx]) break;
        sound.click();
        const keys = story.qaGroups[gIdx].items.map(
          (item) => `ra-${story.id}-${gIdx}-${item.num}`
        );
        const allOpen = keys.every((k) => state.revealedReadingAnswers.has(k));
        keys.forEach((k) => {
          if (allOpen) state.revealedReadingAnswers.delete(k);
          else state.revealedReadingAnswers.add(k);
        });
        renderMain();
        break;
      }
      case 'toggle-all-vocab': {
        const tableId = target.getAttribute('data-table-id');
        const list =
          tableId === 'daily'
            ? DAILY_EXPRESSIONS.items
            : READING_TEXTS.find((s) => s.id === tableId)?.vocab || [];
        if (!list.length) break;
        sound.click();
        const keys = list.map((_, idx) => `vocab-${tableId}-${idx}`);
        const allOpen = keys.every((k) => state.revealedTranslations.has(k));
        keys.forEach((k) => {
          if (allOpen) state.revealedTranslations.delete(k);
          else state.revealedTranslations.add(k);
        });
        renderMain();
        break;
      }
      case 'select-dialogue-tab': {
        const tabId = target.getAttribute('data-tab-id');
        if (tabId && tabId !== state.activeDialogueTab) {
          sound.click();
          state.activeDialogueTab = tabId;
          renderMain();
        }
        break;
      }
      case 'select-tense-dialogue': {
        const dlgId = target.getAttribute('data-dialogue-id');
        if (dlgId && dlgId !== state.activeTenseDialogueId) {
          sound.click();
          state.activeTenseDialogueId = dlgId;
          renderMain();
        }
        break;
      }
      case 'select-phone-dialogue': {
        const dlgId = target.getAttribute('data-dialogue-id');
        if (dlgId && dlgId !== state.activePhoneDialogueId) {
          sound.click();
          state.activePhoneDialogueId = dlgId;
          renderMain();
        }
        break;
      }
      case 'toggle-all-dialogue-lines': {
        const dlgId = target.getAttribute('data-dialogue-id');
        const group = target.getAttribute('data-dialogue-group');
        const source = group === 'phone' ? PHONE_MARKET_DIALOGUES : TENSE_DIALOGUES;
        const dlg = source.find((d) => d.id === dlgId);
        if (!dlg) break;
        sound.click();
        const keys = dlg.lines.map((_, idx) => `dlg-${dlg.id}-${idx}`);
        const allOpen = keys.every((k) => state.revealedTranslations.has(k));
        keys.forEach((k) => {
          if (allOpen) state.revealedTranslations.delete(k);
          else state.revealedTranslations.add(k);
        });
        renderMain();
        break;
      }
      case 'toggle-all-phone-expr': {
        sound.click();
        const keys = PHONE_EXPRESSIONS.map((_, idx) => `phone-expr-${idx}`);
        const allOpen = keys.every((k) => state.revealedTranslations.has(k));
        keys.forEach((k) => {
          if (allOpen) state.revealedTranslations.delete(k);
          else state.revealedTranslations.add(k);
        });
        renderMain();
        break;
      }
      case 'select-option': {
        const optionKey = target.getAttribute('data-option-key');
        if (optionKey) handleSelectOption(optionKey);
        break;
      }
      case 'pick-letter': {
        const letter = target.getAttribute('data-letter');
        if (letter) handlePickLetter(letter);
        break;
      }
      case 'next-question': {
        handleNextQuestion();
        break;
      }
      case 'prev-question': {
        if (state.currentIndex > 0) {
          sound.click();
          state.currentIndex -= 1;
          syncPhaseForQuestion(state.currentIndex);
          renderMain();
        }
        break;
      }
      case 'next-question-step': {
        if (state.currentIndex < QUESTIONS.length - 1) {
          sound.click();
          state.currentIndex += 1;
          syncPhaseForQuestion(state.currentIndex);
          renderMain();
        }
        break;
      }
      case 'jump-question': {
        const idx = Number(target.getAttribute('data-q-index'));
        if (!Number.isNaN(idx) && idx >= 0 && idx < QUESTIONS.length) {
          sound.click();
          state.currentIndex = idx;
          syncPhaseForQuestion(idx);
          renderMain();
        }
        break;
      }
      case 'jump-section': {
        const secId = Number(target.getAttribute('data-section-id'));
        const firstUnanswered = QUESTIONS.findIndex(
          (item) => item.sectionId === secId && !state.answers[item.id]
        );
        const firstInSection = QUESTIONS.findIndex((item) => item.sectionId === secId);
        const targetIdx = firstUnanswered !== -1 ? firstUnanswered : firstInSection;
        if (targetIdx !== -1) {
          sound.click();
          state.currentIndex = targetIdx;
          syncPhaseForQuestion(targetIdx);
          renderMain();
        }
        break;
      }
      case 'toggle-word-guess': {
        sound.click();
        state.wordGuessOpen = !state.wordGuessOpen;
        state.wordGuessError = '';
        renderStageDynamic();
        if (state.wordGuessOpen) {
          const input = rootEl.querySelector('input[name="wordGuess"]');
          if (input) input.focus();
        }
        break;
      }
      case 'dismiss-victory': {
        sound.click();
        state.victoryBannerDismissed = true;
        renderStageDynamic();
        break;
      }
      case 'retry-wrong': {
        handleRetryWrong();
        break;
      }
      case 'toggle-answers-sheet': {
        sound.click();
        state.answersSheetRevealed = !state.answersSheetRevealed;
        renderMain();
        break;
      }
      default:
        break;
    }
  }

  function onSubmit(e) {
    const form = e.target.closest('form[data-action="submit-word-guess"]');
    if (!form) return;
    e.preventDefault();

    const input = form.querySelector('input[name="wordGuess"]');
    const raw = input ? input.value : '';
    const normalized = normalizeSpanish(raw);

    if (!normalized) {
      state.wordGuessError = 'Գրիր բառը՝ ստուգելու համար։';
      renderStageDynamic();
      return;
    }

    if (normalized === SECRET_WORD.raw) {
      const remaining = SECRET_WORD.letters.filter((ch) => !state.guessedLetters.has(ch)).length;
      SECRET_WORD.letters.forEach((ch) => state.guessedLetters.add(ch));
      state.score += Math.max(remaining * 300, 500);
      state.wordSolved = true;
      state.wordGuessOpen = false;
      state.wordGuessError = '';
      state.victoryBannerDismissed = false;
      if (state.phase === 'PICKING_LETTER') {
        state.phase = 'POST_LETTER';
      }
      sound.victory();
      renderStageDynamic();
      renderMain();
    } else {
      sound.wrong();
      state.wordGuessError = `«${raw.trim()}» ճիշտ բառը չէ։ Շարունակի՛ր խաղալ և բացել տառերը։`;
      renderStageDynamic();
      const refreshedInput = rootEl.querySelector('input[name="wordGuess"]');
      if (refreshedInput) {
        refreshedInput.value = raw;
        refreshedInput.focus();
      }
    }
  }

  function onKeyDown(e) {
    if (state.view !== 'game') return;
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    const key = e.key.toUpperCase();
    const q = QUESTIONS[state.currentIndex];

    if (state.phase === 'ANSWERING' && !state.answers[q.id]) {
      const mapNum = { '1': 'A', '2': 'B', '3': 'C', '4': 'D' };
      if (mapNum[key]) {
        e.preventDefault();
        handleSelectOption(mapNum[key]);
      }
    } else if (state.phase === 'WRONG_CONTINUE' || state.phase === 'POST_LETTER') {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleNextQuestion();
      }
    }
  }

  rootEl.addEventListener('click', onClick);
  rootEl.addEventListener('submit', onSubmit);
  window.addEventListener('keydown', onKeyDown);

  renderAll();

  return () => {
    rootEl.removeEventListener('click', onClick);
    rootEl.removeEventListener('submit', onSubmit);
    window.removeEventListener('keydown', onKeyDown);
    if (wheelInstance) wheelInstance.destroy();
  };
}
