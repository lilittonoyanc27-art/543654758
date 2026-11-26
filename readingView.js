// Pure JavaScript renderer for Reading Texts, Click-to-Translate & Click-to-Reveal Q&A

import { READING_TEXTS, DAILY_EXPRESSIONS } from './readingData.js';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const ICONS = {
  translate: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>`,
  eye: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`,
  eyeOff: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>`,
  chevronDown: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
  chevronUp: `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>`,
};

function renderVocabTable(titleEs, titleHy, items, tableId, revealedTranslations) {
  const allShown = items.every((_, idx) => revealedTranslations.has(`vocab-${tableId}-${idx}`));

  return `
    <section class="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
      <div class="px-5 sm:px-7 py-4 bg-gradient-to-r from-[#0E223D] to-[#163861] text-white flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 class="font-display text-lg sm:text-xl font-bold">${escapeHtml(titleEs)}</h3>
          <p class="text-sm text-amber-200 mt-0.5">${escapeHtml(titleHy)} · սեղմիր իսպաներեն բառի վրա</p>
        </div>
        <button
          type="button"
          data-action="toggle-all-vocab"
          data-table-id="${tableId}"
          class="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          ${allShown ? ICONS.eyeOff : ICONS.eye}
          <span>${allShown ? 'Թաքցնել թարգմանությունները' : 'Բացել բոլորը'}</span>
        </button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:gap-px bg-slate-200/80">
        ${items
          .map((item, idx) => {
            const key = `vocab-${tableId}-${idx}`;
            const open = revealedTranslations.has(key);
            return `
              <button
                type="button"
                data-action="toggle-translation"
                data-trans-key="${key}"
                class="w-full text-left bg-white hover:bg-amber-50/70 px-5 py-3.5 transition-colors cursor-pointer flex flex-col justify-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-500"
              >
                <div class="flex items-center justify-between gap-3">
                  <span class="text-base sm:text-[17px] font-semibold text-slate-900">${escapeHtml(item.es)}</span>
                  <span class="text-amber-600 shrink-0">${ICONS.translate}</span>
                </div>
                ${
                  open
                    ? `<span class="text-[15px] sm:text-base font-medium text-[#1D4ED8] animate-reveal">${escapeHtml(
                        item.hy
                      )}</span>`
                    : `<span class="text-xs text-slate-400">Սեղմիր՝ հայերեն թարգմանության համար</span>`
                }
              </button>
            `;
          })
          .join('')}
      </div>
    </section>
  `;
}

export function renderReadingView(state) {
  const activeId = state.activeReadingId || 'partido';
  const story = READING_TEXTS.find((t) => t.id === activeId) || READING_TEXTS[0];
  const isExpressionsOnly = activeId === 'expressions';

  const storyTabsHtml = [
    ...READING_TEXTS.map((item) => {
      const active = activeId === item.id;
      return `
        <button
          type="button"
          data-action="select-reading"
          data-reading-id="${item.id}"
          class="px-4 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
            active
              ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white shadow-sm'
              : 'bg-white border-slate-200 text-slate-700 hover:border-blue-400 hover:text-slate-950'
          }"
        >
          ${escapeHtml(item.titleEs)}
        </button>
      `;
    }),
    `<button
      type="button"
      data-action="select-reading"
      data-reading-id="expressions"
      class="px-4 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
        isExpressionsOnly
          ? 'bg-amber-500 border-amber-500 text-slate-950 shadow-sm'
          : 'bg-white border-amber-300 text-amber-900 hover:bg-amber-50'
      }"
    >
      Expresiones importantes (20)
    </button>`,
  ].join('');

  if (isExpressionsOnly) {
    return `
      <div class="max-w-5xl mx-auto space-y-6">
        <div class="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-sm">
          <div class="text-xs sm:text-sm font-semibold text-blue-700">
            Textos de lectura · A2–B1 · Առօրյա կյանք և ֆուտբոլ
          </div>
          <h1 class="font-display text-2xl sm:text-3xl font-bold text-slate-950 mt-1">
            Ընթերցանություն և զրույց · Lectura y conversación
          </h1>
          <p class="text-base text-slate-600 mt-1.5 leading-relaxed">
            Սեղմիր ցանկացած իսպաներեն նախադասության կամ բառի վրա՝ հայերեն թարգմանությունը բացելու համար։ Հարցերի տակ սեղմիր <strong>«Պատասխան»</strong> կոճակը՝ պատասխանը տեսնելու համար։
          </p>
          <div class="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
            ${storyTabsHtml}
          </div>
        </div>

        ${renderVocabTable(
          DAILY_EXPRESSIONS.titleEs,
          DAILY_EXPRESSIONS.titleHy,
          DAILY_EXPRESSIONS.items,
          'daily',
          state.revealedTranslations
        )}
      </div>
    `;
  }

  const allParasTranslated = story.paragraphs.every((_, idx) =>
    state.revealedTranslations.has(`rp-${story.id}-${idx}`)
  );

  const titleKey = `rtitle-${story.id}`;
  const titleOpen = state.revealedTranslations.has(titleKey);

  return `
    <div class="max-w-5xl mx-auto space-y-7">
      <!-- Reading Header & Story Selector -->
      <div class="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-sm">
        <div class="text-xs sm:text-sm font-semibold text-blue-700">
          Textos de lectura · A2–B1 · Հայերեն ↔ Español
        </div>
        <h1 class="font-display text-2xl sm:text-3xl font-bold text-slate-950 mt-1">
          Ընթերցանություն և հարցեր · Lectura
        </h1>
        <p class="text-base text-slate-700 mt-1.5 leading-relaxed">
          Սեղմիր ցանկացած <strong>իսպաներեն տեքստի</strong> վրա՝ հայերեն թարգմանությունը բացելու համար, իսկ հարցերի տակ սեղմիր <strong>«Պատասխան · Respuesta»</strong>՝ պատասխանը տեսնելու համար։
        </p>

        <div class="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
          ${storyTabsHtml}
        </div>
      </div>

      <!-- Active Story Card -->
      <article class="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div class="px-5 sm:px-8 py-5 bg-gradient-to-r from-[#0B2240] via-[#13335D] to-[#0D2E45] text-white flex flex-wrap items-start justify-between gap-4">
          <button
            type="button"
            data-action="toggle-translation"
            data-trans-key="${titleKey}"
            class="text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-lg"
          >
            <div class="text-xs sm:text-sm text-amber-300 font-medium">
              ${escapeHtml(story.group)} · ${escapeHtml(story.level)}
            </div>
            <h2 class="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1 underline decoration-dotted decoration-amber-300/60 underline-offset-4 group-hover:decoration-amber-300">
              ${escapeHtml(story.titleEs)}
            </h2>
            ${
              titleOpen
                ? `<p class="mt-1.5 text-base sm:text-lg font-semibold text-amber-200 animate-reveal">${escapeHtml(
                    story.titleHy
                  )}</p>`
                : `<p class="mt-1 text-xs text-slate-300">Սեղմիր վերնագրի վրա՝ հայերեն թարգմանության համար</p>`
            }
          </button>

          <button
            type="button"
            data-action="toggle-all-story-paras"
            data-story-id="${story.id}"
            class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            ${ICONS.translate}
            <span>${allParasTranslated ? 'Թաքցնել տեքստի թարգմանությունը' : 'Թարգմանել ամբողջ տեքստը'}</span>
          </button>
        </div>

        <div class="p-5 sm:p-8 space-y-4">
          ${story.paragraphs
            .map((para, idx) => {
              const pKey = `rp-${story.id}-${idx}`;
              const open = state.revealedTranslations.has(pKey);
              return `
                <button
                  type="button"
                  data-action="toggle-translation"
                  data-trans-key="${pKey}"
                  class="w-full text-left rounded-xl p-4 sm:p-5 border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    open
                      ? 'bg-blue-50/60 border-blue-300'
                      : 'bg-slate-50/70 border-slate-200/80 hover:bg-amber-50/60 hover:border-amber-300'
                  }"
                >
                  <p class="text-lg sm:text-[19px] text-slate-950 font-medium leading-[1.8]">
                    ${escapeHtml(para.es)}
                  </p>
                  ${
                    open
                      ? `<p class="mt-3 pt-3 border-t border-blue-200 text-base sm:text-[17px] text-[#102A4C] font-medium leading-[1.75] animate-reveal">
                          ${escapeHtml(para.hy)}
                        </p>`
                      : `<span class="inline-flex items-center gap-1.5 mt-2 text-xs font-semibold text-blue-700">
                          ${ICONS.translate}
                          <span>Սեղմիր՝ հայերեն թարգմանությունը բացելու համար</span>
                        </span>`
                  }
                </button>
              `;
            })
            .join('')}
        </div>
      </article>

      <!-- Questions & Interactive Click-to-Reveal Answers -->
      ${story.qaGroups
        .map((group, gIdx) => {
          const allAnswersOpen = group.items.every((item) =>
            state.revealedReadingAnswers.has(`ra-${story.id}-${gIdx}-${item.num}`)
          );

          return `
            <section class="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
              <div class="px-5 sm:px-7 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 class="font-display text-xl font-bold text-slate-950">
                    ${escapeHtml(group.titleEs)}
                  </h3>
                  <p class="text-sm text-slate-600 mt-0.5">
                    ${escapeHtml(group.titleHy)} · սեղմիր հարցի վրա թարգմանության, իսկ «Պատասխան» կոճակին՝ պատասխանի համար
                  </p>
                </div>

                <button
                  type="button"
                  data-action="toggle-all-qa-answers"
                  data-story-id="${story.id}"
                  data-group-idx="${gIdx}"
                  class="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    allAnswersOpen
                      ? 'bg-slate-200 hover:bg-slate-300 text-slate-900'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  }"
                >
                  ${allAnswersOpen ? ICONS.eyeOff : ICONS.eye}
                  <span>${allAnswersOpen ? 'Թաքցնել պատասխանները' : 'Բացել բոլոր պատասխանները'}</span>
                </button>
              </div>

              <div class="divide-y divide-slate-200/80">
                ${group.items
                  .map((item) => {
                    const qTransKey = `rq-${story.id}-${gIdx}-${item.num}`;
                    const aRevealKey = `ra-${story.id}-${gIdx}-${item.num}`;
                    const aTransKey = `rat-${story.id}-${gIdx}-${item.num}`;
                    const qOpen = state.revealedTranslations.has(qTransKey);
                    const ansShown = state.revealedReadingAnswers.has(aRevealKey);
                    const aTransOpen = state.revealedTranslations.has(aTransKey);

                    return `
                      <div class="p-5 sm:px-7 sm:py-5 space-y-3">
                        <div class="flex flex-wrap items-start justify-between gap-4">
                          <button
                            type="button"
                            data-action="toggle-translation"
                            data-trans-key="${qTransKey}"
                            class="flex-1 min-w-[240px] text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
                          >
                            <div class="flex items-start gap-3">
                              <span class="font-mono-num text-sm font-bold text-white bg-[#1D4ED8] w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                                ${item.num}
                              </span>
                              <div class="flex-1">
                                <p class="text-base sm:text-lg font-bold text-slate-950 leading-snug group-hover:text-blue-800 transition-colors underline decoration-dotted decoration-slate-300 underline-offset-4">
                                  ${escapeHtml(item.qEs)}
                                </p>
                                ${
                                  qOpen
                                    ? `<p class="mt-2 text-base font-medium text-[#1E40AF] bg-blue-50 border border-blue-200 rounded-lg px-3.5 py-2 animate-reveal">
                                        ${escapeHtml(item.qHy)}
                                      </p>`
                                    : `<span class="inline-flex items-center gap-1 mt-1 text-xs font-medium text-slate-500 group-hover:text-blue-700">
                                        ${ICONS.translate} Սեղմիր հարցի վրա՝ հայերեն թարգմանության համար
                                      </span>`
                                }
                              </div>
                            </div>
                          </button>

                          <button
                            type="button"
                            data-action="toggle-reading-answer"
                            data-answer-key="${aRevealKey}"
                            class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 border ${
                              ansShown
                                ? 'bg-emerald-50 border-emerald-400 text-emerald-900 hover:bg-emerald-100'
                                : 'bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700 shadow-sm'
                            }"
                          >
                            <span>${ansShown ? 'Թաքցնել պատասխանը' : 'Պատասխան · Respuesta'}</span>
                            ${ansShown ? ICONS.chevronUp : ICONS.chevronDown}
                          </button>
                        </div>

                        ${
                          ansShown
                            ? `
                          <div class="sm:ml-10 animate-reveal">
                            <button
                              type="button"
                              data-action="toggle-translation"
                              data-trans-key="${aTransKey}"
                              class="w-full text-left rounded-xl bg-emerald-50/90 hover:bg-emerald-100/70 border border-emerald-300 px-4 py-3.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                            >
                              <p class="text-base sm:text-lg font-semibold text-emerald-950 leading-relaxed">
                                — ${escapeHtml(item.aEs)}
                              </p>
                              ${
                                aTransOpen
                                  ? `<p class="mt-2 pt-2 border-t border-emerald-200 text-base font-medium text-emerald-900 leading-relaxed animate-reveal">
                                      — ${escapeHtml(item.aHy)}
                                    </p>`
                                  : `<span class="inline-flex items-center gap-1.5 mt-1.5 text-xs font-semibold text-emerald-700">
                                      ${ICONS.translate} Սեղմիր պատասխանի վրա՝ հայերեն թարգմանության համար
                                    </span>`
                              }
                            </button>
                          </div>
                        `
                            : ''
                        }
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            </section>
          `;
        })
        .join('')}

      ${
        story.vocab
          ? renderVocabTable(
              story.vocabTitleEs,
              story.vocabTitleHy,
              story.vocab,
              story.id,
              state.revealedTranslations
            )
          : renderVocabTable(
              DAILY_EXPRESSIONS.titleEs,
              DAILY_EXPRESSIONS.titleHy,
              DAILY_EXPRESSIONS.items,
              'daily',
              state.revealedTranslations
            )
      }
    </div>
  `;
}
