(function () {
  let currentYear = 2026;
  let currentTab = 'visao-geral';
  let searchQuery = '';

  const MIN_MEDIA_PUBLICA = 28.0;

  const els = {
    yearBtns: document.querySelectorAll('[data-year-btn]'),
    tabBtns: document.querySelectorAll('[data-tab-btn]'),
    searchInput: document.getElementById('search-input'),
    etapasSubtitle: document.getElementById('etapas-subtitle'),
    viewContainer: document.getElementById('view-container'),
    modal: document.getElementById('detail-modal'),
    modalTitle: document.getElementById('modal-title'),
    modalSubtitle: document.getElementById('modal-subtitle'),
    modalBody: document.getElementById('modal-body'),
    modalClose: document.getElementById('modal-close')
  };

  function formatScore(val) {
    return Number(val).toFixed(2).replace('.', ',');
  }

  function renderBonusBadge(cerveja) {
    const badges = [];
    if (cerveja.bos) {
      badges.push(`<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F7F1E6] text-[#9A6E2E] border border-[#E5D3B3]">🏆 BOS ${cerveja.bos}º lugar</span>`);
    }
    if (cerveja.minibos) {
      badges.push(`<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#EAECE4] text-[#4D5B42]">🏅 Mini-BOS ${cerveja.minibos}º lugar</span>`);
    }
    return badges.join(' ');
  }

  function openBrewerModal(title, subtitle, cervejas) {
    els.modalTitle.textContent = title;
    els.modalSubtitle.textContent = subtitle;

    if (!cervejas || cervejas.length === 0) {
      els.modalBody.innerHTML = `<p class="text-sm text-[#586052] py-6 text-center">Detalhamento de amostras disponível apenas a partir da edição 2026.</p>`;
    } else {
      els.modalBody.innerHTML = `
        <div class="divide-y divide-[#E1E4DA]">
          ${cervejas.map(c => `
            <div class="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[#EAECE4] text-[#4D5B42]">${c.concurso}</span>
                  <span class="font-semibold text-[#22261F]">${c.nome}</span>
                </div>
                <p class="text-xs text-[#586052] mt-1">${c.estilo}${c.escola ? ` · Escola ${c.escola}` : ''}</p>
              </div>
              <div class="flex flex-wrap gap-1.5 sm:justify-end shrink-0">
                ${renderBonusBadge(c)}
              </div>
            </div>
          `).join('')}
        </div>
        <p class="text-[11px] text-[#6C7862] pt-3 mt-2 border-t border-[#E1E4DA]">
          Notas individuais das súmulas são confidenciais e disponibilizadas exclusivamente aos autores pela plataforma do concurso.
        </p>
      `;
    }

    els.modal.classList.remove('hidden');
    els.modal.classList.add('flex');
  }

  function closeModal() {
    els.modal.classList.add('hidden');
    els.modal.classList.remove('flex');
  }

  function renderEtapasHeader(etapas) {
    return etapas.map(etapa => {
      if (typeof etapa === 'string') {
        return `<div>• ${etapa}</div>`;
      }
      if (etapa.url) {
        return `
          <div>
            <a href="${etapa.url}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 hover:text-[#4D5B42] underline decoration-[#C8CFC0] underline-offset-2 transition">
              <span>${etapa.nome}</span>
              <span class="text-[10px]">↗</span>
            </a>
          </div>
        `;
      }
      return `<div>• ${etapa.nome}</div>`;
    }).join('');
  }

  function renderVisaoGeral(data) {
    const champ = data.campeaoGeral;
    const filteredRanking = data.rankingGeral
      .filter(r => r.media >= MIN_MEDIA_PUBLICA)
      .filter(r =>
        r.nome.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (r.cervejas && r.cervejas.some(c => c.estilo.toLowerCase().includes(searchQuery.toLowerCase()) || c.nome.toLowerCase().includes(searchQuery.toLowerCase())))
      );

    const filteredEscolas = data.escolas.filter(e =>
      e.campeao.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.escola.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (e.ranking && e.ranking.some(r => r.media >= MIN_MEDIA_PUBLICA && r.nome.toLowerCase().includes(searchQuery.toLowerCase())))
    );

    const hasDetails = champ.cervejas && champ.cervejas.length > 0;

    return `
      <!-- Top Bento Row: Campeão Geral + Top 5 Ranking -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
        <!-- Campeão Geral Card -->
        <div id="hero-champ-card" class="lg:col-span-5 bento-card ${hasDetails ? 'bento-card-interactive' : ''} p-6 sm:p-7 flex flex-col justify-between bg-gradient-to-b from-white to-[#F2F4EE]">
          <div>
            <div class="flex items-center justify-between gap-2 mb-4">
              <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#F7F1E6] text-[#9A6E2E] border border-[#E5D3B3]">
                ★ Campeão Geral ${data.ano}
              </span>
              ${champ.qtd ? `<span class="text-xs text-[#6C7862] font-medium">${champ.qtd} amostras elegíveis</span>` : ''}
            </div>

            <div class="flex flex-col sm:flex-row lg:flex-col items-center text-center sm:text-left lg:text-center gap-4 my-2">
              <div class="w-44 h-44 sm:w-40 sm:h-40 lg:w-48 lg:h-48 shrink-0 flex items-center justify-center">
                <img src="${champ.imagem}" alt="Ilustração Campeão Geral" class="w-full h-full character-art" onerror="this.style.display='none'">
              </div>
              <div>
                <h2 class="font-editorial text-2xl sm:text-3xl font-semibold text-[#2F3828] tracking-tight">${champ.nome}</h2>
                <p class="text-sm text-[#586052] italic mt-1.5">"${champ.frase}"</p>
              </div>
            </div>
          </div>

          <div class="mt-6 pt-4 border-t border-[#E1E4DA] flex items-center justify-between">
            <div>
              <span class="text-xs uppercase tracking-wider text-[#6C7862] block">Média Final</span>
              <span class="text-3xl font-bold text-[#4D5B42] tabular-nums">${formatScore(champ.media)}</span>
              <span class="text-xs text-[#586052]">pts</span>
            </div>
            ${hasDetails ? `
              <span class="text-xs font-semibold text-[#4D5B42] bg-[#EAECE4] px-3 py-2 rounded-xl">
                Ver amostras →
              </span>
            ` : ''}
          </div>
        </div>

        <!-- Top 5 Ranking Geral Card -->
        <div class="lg:col-span-7 bento-card p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-5">
              <div>
                <h3 class="font-editorial text-xl font-semibold text-[#2F3828]">Classificação Geral — Top 5</h3>
                <p class="text-xs text-[#586052] mt-0.5">Média simples de todas as amostras inscritas (mín. 2 por etapa)${hasDetails ? '. Clique para ver as amostras.' : '.'}</p>
              </div>
            </div>

            ${filteredRanking.length === 0 ? `
              <p class="text-sm text-[#586052] py-8 text-center">Nenhum cervejeiro encontrado para "${searchQuery}".</p>
            ` : `
              <div class="space-y-2.5">
                ${filteredRanking.map(item => `
                  <div data-rank-idx="${item.pos}" class="group flex items-center justify-between p-3.5 rounded-2xl border border-[#E1E4DA] ${hasDetails ? 'hover:border-[#4D5B42] hover:bg-[#F6F7F3] cursor-pointer' : ''} transition">
                    <div class="flex items-center gap-3.5 min-w-0">
                      <span class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 tabular-nums ${
                        item.pos === 1 ? 'bg-[#B48642] text-white' :
                        item.pos === 2 ? 'bg-[#6C7862] text-white' :
                        item.pos === 3 ? 'bg-[#8F9A84] text-white' :
                        'bg-[#EAECE4] text-[#4D5B42]'
                      }">
                        ${item.pos}º
                      </span>
                      <div class="truncate">
                        <div class="font-semibold text-[#22261F] truncate ${hasDetails ? 'group-hover:text-[#4D5B42]' : ''} transition">${item.nome}</div>
                        <div class="text-xs text-[#6C7862]">${item.qtd ? `${item.qtd} amostras avaliadas` : `Edição ${data.ano}`}</div>
                      </div>
                    </div>
                    <div class="text-right shrink-0 ml-3">
                      <div class="text-lg font-bold text-[#2F3828] tabular-nums">${formatScore(item.media)}</div>
                      <div class="text-[11px] text-[#6C7862]">média</div>
                    </div>
                  </div>
                `).join('')}
              </div>
            `}
          </div>

          <div class="mt-5 pt-3 border-t border-[#E1E4DA] flex items-center justify-between text-xs text-[#6C7862]">
            <span>Critério oficial: divulgação restrita aos 5 primeiros colocados.</span>
            <button id="btn-go-escolas" class="font-semibold text-[#4D5B42] hover:underline cursor-pointer">Ver Top 5 por Escola →</button>
          </div>
        </div>
      </div>

      <!-- Escolas Section -->
      <div class="mb-4 flex items-end justify-between">
        <div>
          <h3 class="font-editorial text-2xl font-semibold text-[#2F3828]">Campeões por Escola Cervejeira</h3>
          <p class="text-sm text-[#586052]">Maior média simples com pelo menos 2 estilos distintos na mesma escola.</p>
        </div>
        <button id="btn-go-escolas-top" class="hidden sm:inline-block text-xs font-semibold text-[#4D5B42] hover:underline cursor-pointer">Ver classificação completa das escolas →</button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        ${filteredEscolas.map(esc => {
          const escHasDetails = esc.cervejas && esc.cervejas.length > 0;
          return `
            <div data-escola-id="${esc.id}" class="bento-card ${escHasDetails ? 'bento-card-interactive' : ''} p-5 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between gap-1 mb-2">
                  <span class="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EAECE4] text-[#4D5B42]">
                    ${esc.escola}
                  </span>
                </div>

                <div class="w-36 h-36 mx-auto my-2 flex items-center justify-center">
                  <img src="${esc.imagem}" alt="${esc.escola}" class="w-full h-full character-art" onerror="this.style.display='none'">
                </div>

                <div class="text-center mt-1">
                  <div class="text-[11px] font-medium text-[#9A6E2E] uppercase tracking-wide">${esc.tituloPersonagem}</div>
                  <h4 class="font-editorial text-lg font-semibold text-[#22261F] leading-snug mt-0.5">${esc.campeao}</h4>
                  <p class="text-xs text-[#586052] italic mt-2 leading-snug min-h-[4.25rem] flex items-center justify-center">"${esc.frase}"</p>
                </div>
              </div>

              <div class="mt-4 pt-3 border-t border-[#E1E4DA] flex items-center justify-between">
                <div>
                  <span class="text-xl font-bold text-[#4D5B42] tabular-nums">${formatScore(esc.media)}</span>
                  <span class="text-[11px] text-[#6C7862] block">${esc.qtd ? `${esc.qtd} amostras` : 'média final'}</span>
                </div>
                ${escHasDetails ? `
                  <span class="text-xs font-medium text-[#4D5B42] bg-[#F6F7F3] px-2.5 py-1 rounded-lg border border-[#E1E4DA]">
                    Amostras
                  </span>
                ` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderEscolasDetalhadas(data) {
    return `
      <div class="mb-6">
        <h2 class="font-editorial text-2xl font-semibold text-[#2F3828]">Classificação por Escola Cervejeira — Top 5</h2>
        <p class="text-sm text-[#586052] mt-0.5">Cervejeiros elegíveis com pelo menos 2 estilos diferentes na respectiva escola${data.ano === 2026 ? '. Clique em qualquer colocado para ver as amostras.' : '.'}</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        ${data.escolas.map(esc => {
          const rawRanking = esc.ranking || [{ pos: 1, nome: esc.campeao, media: esc.media, qtd: esc.qtd, cervejas: esc.cervejas }];
          const ranking = rawRanking.filter(r => r.media >= MIN_MEDIA_PUBLICA);
          return `
            <div class="bento-card p-6 flex flex-col justify-between">
              <div>
                <div class="flex flex-col sm:flex-row items-center sm:items-start gap-5">
                  <div class="w-28 h-28 shrink-0">
                    <img src="${esc.imagem}" alt="${esc.escola}" class="w-full h-full character-art" onerror="this.style.display='none'">
                  </div>
                  <div class="text-center sm:text-left flex-1">
                    <span class="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EAECE4] text-[#4D5B42]">${esc.escola}</span>
                    <h3 class="font-editorial text-2xl font-semibold text-[#2F3828] mt-2">${esc.campeao}</h3>
                    <p class="text-xs text-[#9A6E2E] font-medium">${esc.tituloPersonagem} · Campeão da Escola</p>
                    <p class="text-xs text-[#586052] italic mt-2">"${esc.frase}"</p>
                  </div>
                </div>

                <div class="mt-5 pt-4 border-t border-[#E1E4DA]">
                  <div class="text-xs font-semibold uppercase tracking-wider text-[#6C7862] mb-2.5">Destaques na Escola</div>
                  <div class="space-y-2">
                    ${ranking.map(r => {
                      const canOpen = r.cervejas && r.cervejas.length > 0;
                      return `
                        <div data-esc-rank="${esc.id}:${r.pos}" class="flex items-center justify-between text-sm px-3.5 py-2.5 rounded-xl border border-[#E1E4DA] bg-[#F6F7F3] ${canOpen ? 'hover:border-[#4D5B42] hover:bg-white cursor-pointer' : ''} transition">
                          <div class="flex items-center gap-2.5 min-w-0 pr-2">
                            <span class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 tabular-nums ${
                              r.pos === 1 ? 'bg-[#B48642] text-white' :
                              r.pos === 2 ? 'bg-[#6C7862] text-white' :
                              r.pos === 3 ? 'bg-[#8F9A84] text-white' :
                              'bg-[#EAECE4] text-[#4D5B42]'
                            }">${r.pos}º</span>
                            <div class="truncate">
                              <span class="font-semibold text-[#22261F] truncate block">${r.nome}</span>
                              ${r.qtd ? `<span class="text-[11px] text-[#6C7862]">${r.qtd} amostras</span>` : ''}
                            </div>
                          </div>
                          <div class="text-right shrink-0">
                            <span class="font-bold text-[#2F3828] tabular-nums">${formatScore(r.media)}</span>
                            <span class="text-[11px] text-[#6C7862] block">média</span>
                          </div>
                        </div>
                      `;
                    }).join('')}
                  </div>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderRegulamento() {
    return `
      <div class="bento-card p-6 sm:p-8 max-w-4xl mx-auto">
        <span class="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#EAECE4] text-[#4D5B42]">Resumo das Regras</span>
        <h2 class="font-editorial text-2xl sm:text-3xl font-semibold text-[#2F3828] mt-3">Como funciona o Circuito Paranaense</h2>
        <p class="text-sm text-[#586052] mt-2">O CPCCC integra os resultados dos concursos oficiais realizados no Paraná pela Acerva-PR e Concerva Maringá.</p>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
          <div class="p-4 rounded-2xl bg-[#F6F7F3] border border-[#E1E4DA]">
            <h4 class="font-semibold text-[#2F3828]">1. Elegibilidade Geral</h4>
            <p class="text-sm text-[#586052] mt-1">Associado adimplente da Acerva-PR ou Concervas do Paraná, com no mínimo <strong>2 cervejas inscritas em cada concurso</strong> participante (mínimo 4 no total).</p>
          </div>
          <div class="p-4 rounded-2xl bg-[#F6F7F3] border border-[#E1E4DA]">
            <h4 class="font-semibold text-[#2F3828]">2. Composição da Nota</h4>
            <p class="text-sm text-[#586052] mt-1">Nota de consenso da mesa na primeira fase (súmula) somada aos bônus de pódio no <strong>Mini-BOS e BOS</strong>: +9 pts (1º), +6 pts (2º) e +3 pts (3º). Sidras e hidroméis não pontuam.</p>
          </div>
          <div class="p-4 rounded-2xl bg-[#F6F7F3] border border-[#E1E4DA]">
            <h4 class="font-semibold text-[#2F3828]">3. Classificação Geral</h4>
            <p class="text-sm text-[#586052] mt-1">Calculada pela <strong>média simples</strong> de todas as inscrições válidas do cervejeiro no Circuito. São divulgados apenas os 5 primeiros colocados.</p>
          </div>
          <div class="p-4 rounded-2xl bg-[#F6F7F3] border border-[#E1E4DA]">
            <h4 class="font-semibold text-[#2F3828]">4. Campeões por Escola</h4>
            <p class="text-sm text-[#586052] mt-1">Exige elegibilidade geral e ao menos <strong>2 inscrições em estilos diferentes</strong> dentro da mesma escola (Alemã, Americana, Belga, Inglesa ou Estilos Especiais).</p>
          </div>
        </div>

        <div class="mt-6 pt-5 border-t border-[#E1E4DA] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="text-xs text-[#6C7862]">Consulte todos os critérios de desempate e a tabela completa de estilos BJCP por escola.</div>
          <a href="assets/regulamento.pdf" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#4D5B42] text-white hover:bg-[#2F3828] transition self-start sm:self-auto">
            📄 Acesse o regulamento completo (PDF) ↗
          </a>
        </div>
      </div>
    `;
  }

  function bindDynamicEvents(data) {
    const heroCard = document.getElementById('hero-champ-card');
    if (heroCard && data.campeaoGeral.cervejas && data.campeaoGeral.cervejas.length > 0) {
      heroCard.addEventListener('click', () => {
        openBrewerModal(
          `${data.campeaoGeral.nome} — Campeão Geral ${data.ano}`,
          `Média final: ${formatScore(data.campeaoGeral.media)} pts · ${data.campeaoGeral.qtd} amostras avaliadas`,
          data.campeaoGeral.cervejas
        );
      });
    }

    document.querySelectorAll('[data-rank-idx]').forEach(el => {
      el.addEventListener('click', () => {
        const pos = Number(el.getAttribute('data-rank-idx'));
        const brewer = data.rankingGeral.find(r => r.pos === pos);
        if (brewer && brewer.cervejas && brewer.cervejas.length > 0) {
          openBrewerModal(
            `${brewer.pos}º Lugar — ${brewer.nome}`,
            `Média final: ${formatScore(brewer.media)} pts · ${brewer.qtd} amostras avaliadas`,
            brewer.cervejas
          );
        }
      });
    });

    document.querySelectorAll('[data-escola-id]').forEach(el => {
      el.addEventListener('click', () => {
        const id = el.getAttribute('data-escola-id');
        const esc = data.escolas.find(e => e.id === id);
        if (esc && esc.cervejas && esc.cervejas.length > 0) {
          openBrewerModal(
            `${esc.escola} — ${esc.campeao}`,
            `Média na escola: ${formatScore(esc.media)} pts · ${esc.qtd} amostras avaliadas`,
            esc.cervejas
          );
        }
      });
    });

    document.querySelectorAll('[data-esc-rank]').forEach(el => {
      el.addEventListener('click', () => {
        const [escId, posStr] = el.getAttribute('data-esc-rank').split(':');
        const esc = data.escolas.find(e => e.id === escId);
        if (!esc || !esc.ranking) return;
        const entry = esc.ranking.find(r => r.pos === Number(posStr));
        if (entry && entry.cervejas && entry.cervejas.length > 0) {
          openBrewerModal(
            `${esc.escola} (${entry.pos}º) — ${entry.nome}`,
            `Média na escola: ${formatScore(entry.media)} pts · ${entry.qtd} amostras avaliadas`,
            entry.cervejas
          );
        }
      });
    });

    ['btn-go-escolas', 'btn-go-escolas-top'].forEach(btnId => {
      const btn = document.getElementById(btnId);
      if (btn) btn.addEventListener('click', () => setTab('escolas'));
    });
  }

  function setYear(year) {
    currentYear = Number(year);
    els.yearBtns.forEach(btn => {
      const isSelected = Number(btn.getAttribute('data-year-btn')) === currentYear;
      btn.className = isSelected
        ? 'px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#4D5B42] text-white shadow-xs transition cursor-pointer'
        : 'px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[#586052] hover:text-[#22261F] transition cursor-pointer';
    });
    render();
  }

  function setTab(tab) {
    currentTab = tab;
    els.tabBtns.forEach(btn => {
      const isSelected = btn.getAttribute('data-tab-btn') === currentTab;
      btn.className = isSelected
        ? 'px-2.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap flex-1 sm:flex-none text-center bg-[#2F3828] text-white transition cursor-pointer'
        : 'px-2.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap flex-1 sm:flex-none text-center text-[#586052] hover:bg-[#EAECE4] transition cursor-pointer';
    });
    render();
  }

  function render() {
    const data = window.CPCCC_DATA[currentYear];
    if (!data) return;

    els.etapasSubtitle.innerHTML = renderEtapasHeader(data.etapas);

    if (currentTab === 'visao-geral') {
      els.viewContainer.innerHTML = renderVisaoGeral(data);
    } else if (currentTab === 'escolas') {
      els.viewContainer.innerHTML = renderEscolasDetalhadas(data);
    } else {
      els.viewContainer.innerHTML = renderRegulamento();
    }

    bindDynamicEvents(data);
  }

  els.yearBtns.forEach(btn => {
    btn.addEventListener('click', () => setYear(btn.getAttribute('data-year-btn')));
  });

  els.tabBtns.forEach(btn => {
    btn.addEventListener('click', () => setTab(btn.getAttribute('data-tab-btn')));
  });

  if (els.searchInput) {
    els.searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      if (currentTab !== 'visao-geral') setTab('visao-geral');
      else render();
    });
  }

  els.modalClose.addEventListener('click', closeModal);
  els.modal.addEventListener('click', (e) => {
    if (e.target === els.modal) closeModal();
  });

  setYear(2026);
})();
