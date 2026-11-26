// Pure JavaScript renderer for Diálogos (Presente & Tiempos del Pasado + Teléfono y Supermercado)

import {
  TENSE_DIALOGUES,
  ALL_TENSES_COMPARISON,
  PHONE_MARKET_DIALOGUES,
  PHONE_MARKET_COMPARISON,
  PHONE_EXPRESSIONS,
} from './dialoguesData.js';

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
};

function renderDialogueLines(dialogueId, lines, revealedTranslations) {
  return `
    <div class="space-y-3">
      ${lines
        .map((line, idx) => {
          const key = `dlg-${dialogueId}-${idx}`;
          const open = revealedTranslations.has(key);
          const isSecondSpeaker =
            line.speaker === 'B' || line.speaker.startsWith('Vendedor');

          return `
            <div class="flex ${isSecondSpeaker ? 'justify-end' : 'justify-start'}">
              <button
                type="button"
                data-action="toggle-translation"
                data-trans-key="${key}"
                class="w-full sm:max-w-[86%] text-left rounded-2xl px-4 sm:px-5 py-3.5 border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  isSecondSpeaker
                    ? open
                      ? 'bg-emerald-50 border-emerald-400'
                      : 'bg-emerald-50/50 border-emerald-200 hover:bg-emerald-50 hover:border-emerald-400'
                    : open
                    ? 'bg-blue-50 border-blue-400'
                    : 'bg-slate-50 border-slate-200 hover:bg-amber-50/60 hover:border-amber-300'
                }"
              >
                <div class="flex items-center justify-between gap-2 mb-1">
                  <span class="text-xs font-bold ${
                    isSecondSpeaker ? 'text-emerald-800' : 'text-blue-800'
                  }">
                    ${escapeHtml(line.speaker === 'A' ? 'Խոսող A' : line.speaker === 'B' ? 'Խոսող B' : line.speaker)}
                  </span>
                  <span class="${isSecondSpeaker ? 'text-emerald-600' : 'text-blue-600'}">${ICONS.translate}</span>
                </div>
                <p class="text-base sm:text-lg font-bold text-slate-950 leading-relaxed">
                  — ${escapeHtml(line.es)}
                </p>
                ${
                  open
                    ? `<p class="mt-2 pt-2 border-t ${
                        isSecondSpeaker ? 'border-emerald-200 text-emerald-950' : 'border-blue-200 text-[#102A4C]'
                      } text-base font-medium leading-relaxed animate-reveal">
                        — ${escapeHtml(line.hy)}
                      </p>`
                    : `<span class="inline-block mt-1 text-xs font-medium text-slate-500">
                        Սեղմիր՝ հայերեն թարգմանության համար
                      </span>`
                }
              </button>
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}

function renderFiveTenseCard(verbGroup, prefix, revealedTranslations) {
  const titleKey = `cmp-title-${prefix}-${verbGroup.id}`;
  const titleOpen = revealedTranslations.has(titleKey);

  return `
    <section class="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
      <div class="px-5 sm:px-6 py-4 bg-gradient-to-r from-[#0E223D] to-[#193B68] text-white flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          data-action="toggle-translation"
          data-trans-key="${titleKey}"
          class="text-left cursor-pointer group"
        >
          <h3 class="font-display text-lg sm:text-xl font-bold underline decoration-dotted decoration-amber-300/60 underline-offset-4">
            ${escapeHtml(verbGroup.titleEs)}${
              titleOpen
                ? ` <span class="text-amber-300 font-semibold">— ${escapeHtml(verbGroup.titleHy)}</span>`
                : ''
            }
          </h3>
        </button>
        <span class="text-xs text-amber-200 font-medium">Սեղմիր իսպաներեն նախադասության վրա</span>
      </div>

      <div class="divide-y divide-slate-200/80">
        ${verbGroup.rows
          .map((row, idx) => {
            const key = `cmp-${prefix}-${verbGroup.id}-${idx}`;
            const open = revealedTranslations.has(key);
            return `
              <button
                type="button"
                data-action="toggle-translation"
                data-trans-key="${key}"
                class="w-full text-left px-5 sm:px-6 py-3.5 hover:bg-amber-50/70 transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500"
              >
                <span class="sm:w-40 shrink-0 text-xs sm:text-sm font-bold text-[#1D4ED8] font-mono-num">
                  ${escapeHtml(row.tiempo)}
                </span>
                <div class="flex-1">
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-base sm:text-lg font-bold text-slate-950">${escapeHtml(row.es)}</span>
                    <span class="text-amber-600 shrink-0">${ICONS.translate}</span>
                  </div>
                  ${
                    open
                      ? `<p class="mt-1 text-base font-medium text-[#1E40AF] animate-reveal">${escapeHtml(
                          row.hy
                        )}</p>`
                      : `<span class="text-xs text-slate-400">Սեղմիր՝ հայերեն թարգմանության համար</span>`
                  }
                </div>
              </button>
            `;
          })
          .join('')}
      </div>
    </section>
  `;
}

export function renderDialoguesView(state) {
  const activeTab = state.activeDialogueTab || 'tenses'; // 'tenses' | 'phone' | 'all-compare'
  const activeTenseId = state.activeTenseDialogueId || 'presente';
  const activePhoneId = state.activePhoneDialogueId || 'amigos';

  const topSwitcherHtml = `
    <div class="mt-4 flex flex-wrap items-center gap-2">
      <button
        type="button"
        data-action="select-dialogue-tab"
        data-tab-id="tenses"
        class="px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer border whitespace-nowrap ${
          activeTab === 'tenses'
            ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white shadow-sm'
            : 'bg-white border-slate-200 text-slate-700 hover:border-blue-400 hover:text-slate-950'
        }"
      >
        Presente y pasados (5 երկխոսություն)
      </button>
      <button
        type="button"
        data-action="select-dialogue-tab"
        data-tab-id="phone"
        class="px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer border whitespace-nowrap ${
          activeTab === 'phone'
            ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
            : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-400 hover:text-slate-950'
        }"
      >
        Teléfono y supermercado (5 երկխոսություն + 17 արտահայտություն)
      </button>
      <button
        type="button"
        data-action="select-dialogue-tab"
        data-tab-id="all-compare"
        class="px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer border whitespace-nowrap ${
          activeTab === 'all-compare'
            ? 'bg-amber-500 border-amber-500 text-slate-950 shadow-sm'
            : 'bg-white border-amber-300 text-amber-900 hover:bg-amber-50'
        }"
      >
        Բոլոր ժամանակների համեմատություն
      </button>
    </div>
  `;

  let bodyHtml = '';

  if (activeTab === 'tenses') {
    const dlg = TENSE_DIALOGUES.find((d) => d.id === activeTenseId) || TENSE_DIALOGUES[0];
    const allLinesOpen = dlg.lines.every((_, idx) =>
      state.revealedTranslations.has(`dlg-${dlg.id}-${idx}`)
    );
    const titleKey = `dlg-title-${dlg.id}`;
    const titleOpen = state.revealedTranslations.has(titleKey);

    bodyHtml = `
      <!-- Tense Dialogue Selector -->
      <div class="flex items-center gap-2 overflow-x-auto pb-1">
        ${TENSE_DIALOGUES.map((item) => {
          const isAct = item.id === dlg.id;
          return `
            <button
              type="button"
              data-action="select-tense-dialogue"
              data-dialogue-id="${item.id}"
              class="px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
                isAct
                  ? 'bg-[#0E223D] border-[#0E223D] text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-blue-400 hover:text-slate-950'
              }"
            >
              ${escapeHtml(item.tenseEs)}
            </button>
          `;
        }).join('')}
      </div>

      <!-- Active Tense Dialogue Card -->
      <article class="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div class="px-5 sm:px-8 py-5 bg-gradient-to-r from-[#0B2240] via-[#153562] to-[#0E2F4A] text-white space-y-2.5">
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p class="text-sm font-bold text-amber-300">${escapeHtml(dlg.tenseEs)} — ${escapeHtml(dlg.tenseHy)}</p>
              <button
                type="button"
                data-action="toggle-translation"
                data-trans-key="${titleKey}"
                class="text-left mt-1 cursor-pointer group"
              >
                <h2 class="font-display text-2xl sm:text-3xl font-extrabold text-white underline decoration-dotted decoration-amber-300/60 underline-offset-4">
                  Diálogo: ${escapeHtml(dlg.titleEs)}
                </h2>
                ${
                  titleOpen
                    ? `<p class="mt-1 text-base font-semibold text-amber-200 animate-reveal">${escapeHtml(
                        dlg.titleHy
                      )}</p>`
                    : `<p class="mt-1 text-xs text-slate-300">Սեղմիր վերնագրի վրա՝ հայերեն թարգմանության համար</p>`
                }
              </button>
            </div>

            <button
              type="button"
              data-action="toggle-all-dialogue-lines"
              data-dialogue-id="${dlg.id}"
              data-dialogue-group="tenses"
              class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              ${ICONS.translate}
              <span>${allLinesOpen ? 'Թաքցնել թարգմանությունները' : 'Թարգմանել ամբողջ երկխոսությունը'}</span>
            </button>
          </div>

          <p class="text-sm sm:text-base text-slate-100 leading-relaxed max-w-3xl">
            ${escapeHtml(dlg.ruleHy)}
          </p>
          ${
            dlg.structure
              ? `<p class="text-sm font-mono-num font-bold text-emerald-300">${escapeHtml(dlg.structure)}</p>`
              : ''
          }
          <div class="text-xs sm:text-sm text-amber-100/90 pt-1">
            <strong class="text-amber-300">Marcadores temporales · Ժամանակի ցուցիչներ:</strong>
            ${escapeHtml(dlg.markers.join(', '))}
          </div>
        </div>

        <div class="p-5 sm:p-8">
          ${renderDialogueLines(dlg.id, dlg.lines, state.revealedTranslations)}
        </div>
      </article>

      <!-- Pair Comparison Table if present -->
      ${
        dlg.comparison
          ? `
        <section class="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
          <div class="px-5 sm:px-7 py-4 bg-slate-50 border-b border-slate-200">
            <h3 class="font-display text-xl font-bold text-slate-950">
              Comparación — Համեմատություն (${escapeHtml(dlg.comparison.col1)} ↔ ${escapeHtml(
              dlg.comparison.col2
            )})
            </h3>
            <p class="text-sm text-slate-600 mt-0.5">Սեղմիր ցանկացած իսպաներեն նախադասության վրա՝ հայերեն թարգմանության համար</p>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:gap-px bg-slate-200/80">
            ${dlg.comparison.rows
              .map((row, idx) => {
                const lKey = `pair-l-${dlg.id}-${idx}`;
                const rKey = `pair-r-${dlg.id}-${idx}`;
                const lOpen = state.revealedTranslations.has(lKey);
                const rOpen = state.revealedTranslations.has(rKey);
                return `
                  <button
                    type="button"
                    data-action="toggle-translation"
                    data-trans-key="${lKey}"
                    class="w-full text-left bg-white hover:bg-blue-50/60 px-5 py-3.5 transition-colors cursor-pointer"
                  >
                    <span class="text-xs font-bold text-slate-500 block mb-0.5">${escapeHtml(dlg.comparison.col1)}</span>
                    <span class="text-base sm:text-lg font-bold text-slate-900">${escapeHtml(row.leftEs)}</span>
                    ${
                      lOpen
                        ? `<span class="block mt-1 text-base font-medium text-[#1D4ED8] animate-reveal">${escapeHtml(
                            row.leftHy
                          )}</span>`
                        : ''
                    }
                  </button>
                  <button
                    type="button"
                    data-action="toggle-translation"
                    data-trans-key="${rKey}"
                    class="w-full text-left bg-white hover:bg-emerald-50/60 px-5 py-3.5 transition-colors cursor-pointer"
                  >
                    <span class="text-xs font-bold text-emerald-700 block mb-0.5">${escapeHtml(dlg.comparison.col2)}</span>
                    <span class="text-base sm:text-lg font-bold text-slate-950">${escapeHtml(row.rightEs)}</span>
                    ${
                      rOpen
                        ? `<span class="block mt-1 text-base font-medium text-emerald-800 animate-reveal">${escapeHtml(
                            row.rightHy
                          )}</span>`
                        : ''
                    }
                  </button>
                `;
              })
              .join('')}
          </div>
        </section>
      `
          : ''
      }
    `;
  } else if (activeTab === 'phone') {
    const dlg =
      PHONE_MARKET_DIALOGUES.find((d) => d.id === activePhoneId) || PHONE_MARKET_DIALOGUES[0];
    const allLinesOpen = dlg.lines.every((_, idx) =>
      state.revealedTranslations.has(`dlg-${dlg.id}-${idx}`)
    );
    const allPhoneExprOpen = PHONE_EXPRESSIONS.every((_, idx) =>
      state.revealedTranslations.has(`phone-expr-${idx}`)
    );
    const titleKey = `dlg-title-${dlg.id}`;
    const titleOpen = state.revealedTranslations.has(titleKey);

    bodyHtml = `
      <!-- Phone & Supermarket Dialogue Selector -->
      <div class="flex items-center gap-2 overflow-x-auto pb-1">
        ${PHONE_MARKET_DIALOGUES.map((item) => {
          const isAct = item.id === dlg.id;
          return `
            <button
              type="button"
              data-action="select-phone-dialogue"
              data-dialogue-id="${item.id}"
              class="px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
                isAct
                  ? 'bg-emerald-700 border-emerald-700 text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-400 hover:text-slate-950'
              }"
            >
              ${escapeHtml(item.titleEs)}
            </button>
          `;
        }).join('')}
      </div>

      <!-- Active Phone / Supermarket Dialogue -->
      <article class="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div class="px-5 sm:px-8 py-5 bg-gradient-to-r from-[#0B2E28] via-[#0F4C3A] to-[#0B2240] text-white flex flex-wrap items-start justify-between gap-4">
          <button
            type="button"
            data-action="toggle-translation"
            data-trans-key="${titleKey}"
            class="text-left cursor-pointer group"
          >
            <div class="text-xs sm:text-sm font-semibold text-amber-300">
              Conversaciones telefónicas y en el supermercado · Հեռախոսային զրույցներ և սուպերմարկետ
            </div>
            <h2 class="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1 underline decoration-dotted decoration-amber-300/60 underline-offset-4">
              ${escapeHtml(dlg.titleEs)}
            </h2>
            ${
              titleOpen
                ? `<p class="mt-1 text-base font-semibold text-amber-200 animate-reveal">${escapeHtml(
                    dlg.titleHy
                  )}</p>`
                : `<p class="mt-1 text-xs text-slate-200">Սեղմիր վերնագրի վրա՝ հայերեն թարգմանության համար</p>`
            }
          </button>

          <button
            type="button"
            data-action="toggle-all-dialogue-lines"
            data-dialogue-id="${dlg.id}"
            data-dialogue-group="phone"
            class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            ${ICONS.translate}
            <span>${allLinesOpen ? 'Թաքցնել թարգմանությունները' : 'Թարգմանել ամբողջ երկխոսությունը'}</span>
          </button>
        </div>

        <div class="p-5 sm:p-8">
          ${renderDialogueLines(dlg.id, dlg.lines, state.revealedTranslations)}
        </div>
      </article>

      <!-- Phone Expressions Table (17 items) -->
      <section class="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div class="px-5 sm:px-7 py-4 bg-gradient-to-r from-[#0E223D] to-[#163861] text-white flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="font-display text-lg sm:text-xl font-bold">Expresiones telefónicas</h3>
            <p class="text-sm text-amber-200 mt-0.5">Հեռախոսային արտահայտություններ · սեղմիր իսպաներեն արտահայտության վրա</p>
          </div>
          <button
            type="button"
            data-action="toggle-all-phone-expr"
            class="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            ${allPhoneExprOpen ? ICONS.eyeOff : ICONS.eye}
            <span>${allPhoneExprOpen ? 'Թաքցնել բոլորը' : 'Բացել բոլորը'}</span>
          </button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:gap-px bg-slate-200/80">
          ${PHONE_EXPRESSIONS.map((item, idx) => {
            const key = `phone-expr-${idx}`;
            const open = state.revealedTranslations.has(key);
            return `
              <button
                type="button"
                data-action="toggle-translation"
                data-trans-key="${key}"
                class="w-full text-left bg-white hover:bg-amber-50/70 px-5 py-3.5 transition-colors cursor-pointer flex flex-col justify-center gap-1"
              >
                <div class="flex items-center justify-between gap-3">
                  <span class="text-base sm:text-[17px] font-bold text-slate-900">${escapeHtml(item.es)}</span>
                  <span class="text-amber-600 shrink-0">${ICONS.translate}</span>
                </div>
                ${
                  open
                    ? `<span class="text-base font-medium text-[#1D4ED8] animate-reveal">${escapeHtml(
                        item.hy
                      )}</span>`
                    : `<span class="text-xs text-slate-400">Սեղմիր՝ հայերեն թարգմանության համար</span>`
                }
              </button>
            `;
          }).join('')}
        </div>
      </section>

      <!-- Phone & Supermarket Tense Comparison -->
      <div class="grid grid-cols-1 gap-5">
        ${PHONE_MARKET_COMPARISON.map((group) =>
          renderFiveTenseCard(group, 'pm', state.revealedTranslations)
        ).join('')}
      </div>
    `;
  } else {
    bodyHtml = `
      <div class="space-y-6">
        ${ALL_TENSES_COMPARISON.map((group) =>
          renderFiveTenseCard(group, 'all', state.revealedTranslations)
        ).join('')}
        ${PHONE_MARKET_COMPARISON.map((group) =>
          renderFiveTenseCard(group, 'pm2', state.revealedTranslations)
        ).join('')}
      </div>
    `;
  }

  return `
    <div class="max-w-5xl mx-auto space-y-6">
      <div class="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-sm">
        <div class="text-xs sm:text-sm font-semibold text-blue-700">
          Diálogos · Presente, pasado, teléfono y supermercado
        </div>
        <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-slate-950 mt-1">
          Երկխոսություններ և ժամանակների համեմատություն
        </h1>
        <p class="text-base text-slate-700 mt-1.5 leading-relaxed">
          Սեղմիր ցանկացած <strong>իսպաներեն արտահայտության կամ տողի վրա</strong>՝ հայերեն թարգմանությունը բացելու համար։
        </p>
        ${topSwitcherHtml}
      </div>

      ${bodyHtml}
    </div>
  `;
}
