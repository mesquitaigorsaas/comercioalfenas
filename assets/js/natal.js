/* =====================================================================
   Clima de Natal — um arquivo só, para o site inteiro.

   O que faz, tudo discreto e sem atrapalhar clique nem rolagem
   (nada aqui recebe o mouse, a não ser o botão da música):
     - um cordão de luzinhas piscando embaixo do cabeçalho;
     - um gorro de Papai Noel na sacolinha da logo;
     - neve fina caindo (some para quem pediu ao sistema "reduzir
       movimento");
     - uma caixinha de música tocando Jingle Bells bem baixinho;
     - uma linha de boas festas no rodapé.

   A música é gerada aqui mesmo pelo navegador (Web Audio), nota por
   nota, como uma caixinha de música: não há arquivo de áudio para
   baixar, nem direito autoral — a melodia é de 1857.

   Navegador nenhum deixa um site tocar som sozinho ao abrir. Por isso
   a música começa no primeiro toque/clique do visitante na página.
   O botãozinho no canto liga e desliga; se a pessoa desligar, o site
   lembra e não toca mais para ela.

   Some sozinho a partir de 26/12/2026 (depois vem o tema de Ano Novo). Para tirar antes,
   basta apagar a linha <script src="assets/js/natal.js"> das páginas.
   ===================================================================== */
(function () {
    const FIM = new Date('2026-12-25T23:59:59');   // some a partir de 26/12/2026
    // Com ?tema=anonovo no endereço, mostra a prévia do Ano Novo no lugar.
    if (new Date() > FIM || /[?&]tema=anonovo\b/.test(location.search)) return;

    const semMovimento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ---------------------------------------------------------- estilos
    const css = `
    .natal-luzes { position: absolute; left: 0; right: 0; bottom: -15px; height: 22px; pointer-events: none; overflow: visible; }
    .natal-luzes svg { display: block; width: 100%; height: 22px; overflow: visible; }
    .natal-luzes .fio { fill: none; stroke: #334155; stroke-width: 1.2; opacity: .55; }
    .natal-luzes .bocal { fill: #475569; }
    .natal-luzes .lampada { animation: natal-pisca 2.4s ease-in-out infinite; }
    .natal-luzes .c1 { fill: #ef4444; filter: drop-shadow(0 0 3px #ef4444); }
    .natal-luzes .c2 { fill: #facc15; filter: drop-shadow(0 0 3px #facc15); animation-delay: .6s; }
    .natal-luzes .c3 { fill: #22c55e; filter: drop-shadow(0 0 3px #22c55e); animation-delay: 1.2s; }
    .natal-luzes .c4 { fill: #3b82f6; filter: drop-shadow(0 0 3px #3b82f6); animation-delay: 1.8s; }
    @keyframes natal-pisca { 0%, 100% { opacity: 1; } 50% { opacity: .35; } }

    .logo.natal-logo { position: relative; }
    /* O gorro vai na sacolinha, que agora começa depois da árvore
       (46px + 8px de espaço; 35px + 8px até 900px). */
    .natal-gorro { position: absolute; pointer-events: none; width: 38px; left: 56px; top: -16px; transform: rotate(-14deg); }
    @media (max-width: 900px) { .natal-gorro { width: 29px; left: 44px; top: -12px; } }

    /* Bolas de Natal penduradas logo abaixo do cabeçalho, embaixo do
       botão "+ CADASTRAR ANÚNCIO" e da mesma largura dele. Posição e
       largura vêm do JavaScript (seguem o botão). Como estão dentro do
       cabeçalho, que é fixo no topo, descem junto ao rolar. */
    .natal-bolas {
        position: absolute; top: 100%; height: auto; pointer-events: none;
        filter: drop-shadow(0 4px 5px rgba(15, 23, 42, .25));
        transform-origin: top center; animation: natal-balanca 5s ease-in-out infinite;
    }
    @keyframes natal-balanca { 0%, 100% { transform: rotate(0); } 50% { transform: rotate(1.2deg); } }
    @media (prefers-reduced-motion: reduce) { .natal-bolas { animation: none; } }
    /* Até 900px o botão vai para dentro do menu e a faixa amarela
       centraliza o texto: as bolas cairiam em cima dele. */
    @media (max-width: 900px) { .natal-bolas { display: none; } }

    .natal-neve { position: fixed; inset: 0; pointer-events: none; z-index: 900; }

    .natal-musica {
        position: fixed; left: 16px; bottom: 16px; z-index: 1001;
        width: 44px; height: 44px; border-radius: 50%;
        border: 2px solid #ffffff; background: #b91c1c; color: #ffffff;
        box-shadow: 0 4px 14px rgba(0,0,0,.18);
        display: flex; align-items: center; justify-content: center;
        cursor: pointer; font-size: 1.05rem; padding: 0;
        transition: transform .2s, background-color .2s;
    }
    .natal-musica:hover { transform: scale(1.08); }
    .natal-musica.desligada { background: #64748b; }
    .natal-musica.desligada::after {
        content: ''; position: absolute; width: 26px; height: 2px; background: #ffffff;
        transform: rotate(-45deg); border-radius: 2px;
    }
    .natal-musica .dica {
        position: absolute; left: 52px; white-space: nowrap; background: #0f172a; color: #ffffff;
        font-size: .75rem; padding: 6px 10px; border-radius: 6px; opacity: 0; pointer-events: none;
        transition: opacity .2s; font-family: 'Segoe UI', sans-serif;
    }
    .natal-musica:hover .dica, .natal-musica:focus-visible .dica { opacity: 1; }

    /* Árvore: no cabeçalho, à esquerda da logo, com a mesma altura da
       imagem da logo (60px; 46px até 900px de largura, como no
       header.css). Proporção do desenho: 230 x 300. */
    .natal-arvore {
        display: block; flex: none; pointer-events: none;
        height: 60px; width: 46px;
        filter: drop-shadow(0 2px 3px rgba(15, 23, 42, .2));
    }
    @media (max-width: 900px) { .natal-arvore { height: 46px; width: 35px; } }
    .natal-arvore .bulbo { animation: natal-pisca 1.8s ease-in-out infinite; }
    .natal-arvore .d1 { animation-delay: .3s; } .natal-arvore .d2 { animation-delay: .6s; }
    .natal-arvore .d3 { animation-delay: .9s; } .natal-arvore .d4 { animation-delay: 1.2s; }
    .natal-arvore .d5 { animation-delay: 1.5s; }
    .natal-arvore .faisca { transform-box: fill-box; transform-origin: center; animation: natal-faisca 2.6s ease-in-out infinite; }
    @keyframes natal-faisca { 0%, 100% { opacity: 0; transform: scale(.4); } 50% { opacity: 1; transform: scale(1); } }
    .natal-arvore .raios { transform-box: fill-box; transform-origin: center; animation: natal-gira 14s linear infinite; }
    @keyframes natal-gira { to { transform: rotate(360deg); } }
    .natal-arvore .estrela { transform-box: fill-box; transform-origin: center; animation: natal-estrela 3s ease-in-out infinite; }
    @keyframes natal-estrela { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.1); } }
    @media (prefers-reduced-motion: reduce) {
        .natal-arvore .bulbo, .natal-arvore .faisca, .natal-arvore .raios, .natal-arvore .estrela, .natal-luzes .lampada { animation: none; }
    }

    .natal-boas-festas { text-align: center; color: #e2e8f0; font-size: .9rem; margin-bottom: 10px; }
    `;
    const estilo = document.createElement('style');
    estilo.textContent = css;
    document.head.appendChild(estilo);

    // ---------------------------------------------------------- luzinhas
    const CORES = ['c1', 'c2', 'c3', 'c4'];
    function desenharLuzes(caixa) {
        const largura = caixa.clientWidth;
        if (!largura) return;
        const passo = largura < 600 ? 38 : 46;
        const n = Math.max(2, Math.round(largura / passo));
        const vao = largura / n;
        let caminho = 'M0,2';
        let lampadas = '';
        for (let i = 0; i < n; i++) {
            const x0 = i * vao, x1 = x0 + vao, meio = x0 + vao / 2;
            caminho += ` Q${meio},14 ${x1},2`;
            const cor = CORES[i % CORES.length];
            // lâmpada pendurada no ponto mais baixo do fio
            lampadas += `<rect class="bocal" x="${meio - 2}" y="7" width="4" height="3" rx="1"/>` +
                `<ellipse class="lampada ${cor}" cx="${meio}" cy="14" rx="3.6" ry="5.2"/>`;
        }
        caixa.innerHTML = `<svg viewBox="0 0 ${largura} 22" preserveAspectRatio="none" aria-hidden="true">
            <path class="fio" d="${caminho}"/>${lampadas}</svg>`;
    }

    // ---------------------------------------------------------- gorro
    const GORRO = `<svg class="natal-gorro" viewBox="0 0 64 56" aria-hidden="true">
        <path d="M8 44 C10 22 26 6 44 8 C52 9 58 16 60 26 L52 24 C48 18 42 18 38 22 C34 28 34 36 36 44 Z" fill="#dc2626"/>
        <path d="M44 8 C52 9 58 16 60 26 L52 24 C50 18 46 14 44 8 Z" fill="#b91c1c"/>
        <rect x="4" y="40" width="38" height="11" rx="5.5" fill="#ffffff" stroke="#e2e8f0"/>
        <circle cx="58" cy="29" r="6" fill="#ffffff" stroke="#e2e8f0"/>
    </svg>`;

    // ---------------------------------------------------------- árvore
    // Desenhada aqui, peça por peça, num quadro de 230 x 300:
    // quatro andares de galhos com borda recortada e neve nas pontas,
    // cordão de luzes em curva, bolas com reflexo, estrela com raios
    // girando, faíscas em volta e presentes no pé.
    function montarArvore() {
        const cx = 115;
        const andares = [
            { topo: 52,  base: 118, larg: 92 },
            { topo: 84,  base: 162, larg: 136 },
            { topo: 122, base: 208, larg: 178 },
            { topo: 164, base: 252, larg: 216 }
        ];
        const r = (n) => Math.round(n * 10) / 10;
        const pontoQ = (p0, p1, p2, t) => ({
            x: (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * p1.x + t * t * p2.x,
            y: (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * p1.y + t * t * p2.y
        });

        let galhos = '', neve = '', luzes = '', fios = '';
        const CORES_LUZ = ['#fde047', '#f87171', '#60a5fa', '#4ade80', '#f9a8d4'];
        let nLuz = 0;

        // de baixo para cima: o andar de cima cobre a base do de baixo
        for (let i = andares.length - 1; i >= 0; i--) {
            const a = andares[i];
            const esq = cx - a.larg / 2, dir = cx + a.larg / 2;
            const cortes = Math.max(4, Math.round(a.larg / 24));
            const passo = a.larg / cortes;

            let d = `M${cx},${a.topo} Q${r(cx - a.larg * 0.16)},${r(a.topo + (a.base - a.topo) * 0.62)} ${r(esq)},${a.base}`;
            let borda = `M${r(esq)},${a.base}`;
            for (let k = 0; k < cortes; k++) {
                const x0 = esq + k * passo, x1 = x0 + passo;
                d += ` Q${r(x0 + passo / 2)},${a.base + 9} ${r(x1)},${a.base}`;
                borda += ` Q${r(x0 + passo / 2)},${a.base + 9} ${r(x1)},${a.base}`;
            }
            d += ` Q${r(cx + a.larg * 0.16)},${r(a.topo + (a.base - a.topo) * 0.62)} ${cx},${a.topo} Z`;

            galhos += `<path d="${d}" fill="url(#natalGalho)"/>` +
                // sombra suave do lado direito, para dar volume
                `<path d="${d}" fill="url(#natalSombra)"/>`;
            neve += `<path d="${borda}" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="9 7" opacity=".92"/>`;

            // cordão de luzes atravessando o andar, caindo da esquerda para a direita
            const p0 = { x: cx - a.larg * 0.36, y: a.topo + (a.base - a.topo) * 0.42 };
            const p2 = { x: cx + a.larg * 0.40, y: a.topo + (a.base - a.topo) * 0.78 };
            const p1 = { x: cx, y: p2.y + 14 };
            fios += `<path d="M${r(p0.x)},${r(p0.y)} Q${r(p1.x)},${r(p1.y)} ${r(p2.x)},${r(p2.y)}" fill="none" stroke="#14532d" stroke-width="1.1" opacity=".8"/>`;
            const qtd = Math.max(4, Math.round(a.larg / 26));
            for (let k = 0; k <= qtd; k++) {
                const p = pontoQ(p0, p1, p2, k / qtd);
                const cor = CORES_LUZ[nLuz % CORES_LUZ.length];
                luzes += `<circle class="bulbo d${nLuz % 6}" cx="${r(p.x)}" cy="${r(p.y + 2.5)}" r="3.1" fill="${cor}" filter="url(#natalLuz)"/>`;
                nLuz++;
            }
        }

        // bolas: posição, raio e cor fixos — a árvore é sempre igual
        const BOLAS = [
            [98, 100, 6, 'Vermelha'], [134, 106, 5.5, 'Dourada'],
            [80, 140, 6.5, 'Azul'], [118, 146, 6, 'Vermelha'], [152, 138, 5.5, 'Roxa'],
            [66, 186, 7, 'Dourada'], [102, 192, 6.5, 'Roxa'], [140, 188, 7, 'Azul'], [170, 180, 6, 'Vermelha'],
            [50, 232, 7.5, 'Vermelha'], [86, 238, 7, 'Azul'], [124, 236, 7.5, 'Dourada'], [160, 232, 7, 'Vermelha'], [190, 226, 6.5, 'Roxa']
        ];
        const bolas = BOLAS.map(([x, y, raio, cor]) =>
            `<rect x="${x - 2}" y="${y - raio - 3}" width="4" height="3.4" rx="1" fill="#d4a017"/>` +
            `<circle cx="${x}" cy="${y}" r="${raio}" fill="url(#natalBola${cor})"/>` +
            `<ellipse cx="${r(x - raio * 0.35)}" cy="${r(y - raio * 0.38)}" rx="${r(raio * 0.32)}" ry="${r(raio * 0.22)}" fill="#ffffff" opacity=".75"/>`
        ).join('');

        // faíscas em volta da árvore
        const FAISCAS = [[30, 70, 7], [200, 92, 6], [16, 170, 5], [214, 160, 7], [40, 120, 4], [196, 40, 5], [36, 30, 5]];
        const faiscas = FAISCAS.map(([x, y, t], k) =>
            `<path class="faisca" style="animation-delay:${(k * 0.37).toFixed(2)}s" d="M${x},${y - t} Q${x},${y} ${x + t},${y} Q${x},${y} ${x},${y + t} Q${x},${y} ${x - t},${y} Q${x},${y} ${x},${y - t} Z" fill="#fde68a"/>`
        ).join('');

        const bola = (id, claro, escuro) =>
            `<radialGradient id="natalBola${id}" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="${claro}"/><stop offset="1" stop-color="${escuro}"/></radialGradient>`;

        return `<svg class="natal-arvore" viewBox="0 0 230 300" aria-hidden="true">
        <defs>
            <linearGradient id="natalGalho" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stop-color="#2f9e57"/><stop offset=".55" stop-color="#1f7a43"/><stop offset="1" stop-color="#0f5130"/>
            </linearGradient>
            <linearGradient id="natalSombra" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#052e16" stop-opacity=".28"/>
            </linearGradient>
            <radialGradient id="natalAura"><stop offset="0" stop-color="#fef3c7" stop-opacity=".95"/><stop offset="1" stop-color="#fef3c7" stop-opacity="0"/></radialGradient>
            <linearGradient id="natalOuro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#facc15"/><stop offset="1" stop-color="#d97706"/></linearGradient>
            <filter id="natalLuz" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            ${bola('Vermelha', '#fca5a5', '#b91c1c')}${bola('Dourada', '#fef08a', '#ca8a04')}
            ${bola('Azul', '#93c5fd', '#1d4ed8')}${bola('Roxa', '#d8b4fe', '#7e22ce')}
        </defs>
        ${faiscas}
        <!-- tronco -->
        <rect x="104" y="250" width="22" height="20" rx="2" fill="#7c4a1e"/>
        <rect x="104" y="250" width="7" height="20" fill="#9a5b26"/>
        ${galhos}${neve}${fios}${bolas}${luzes}
        <!-- estrela com aura e raios -->
        <circle cx="${cx}" cy="34" r="30" fill="url(#natalAura)"/>
        <g class="raios" opacity=".75">
            ${Array.from({ length: 12 }, (_, k) => `<rect x="${cx - 0.9}" y="6" width="1.8" height="15" rx=".9" fill="#fde68a" transform="rotate(${k * 30} ${cx} 34)"/>`).join('')}
        </g>
        <path class="estrela" d="M115 16 L120.3 28.6 L133.9 29.6 L123.5 38.4 L126.8 51.6 L115 44.4 L103.2 51.6 L106.5 38.4 L96.1 29.6 L109.7 28.6 Z"
              fill="url(#natalOuro)" stroke="#b45309" stroke-width="1.2" stroke-linejoin="round"/>
        <!-- presentes -->
        <rect x="58" y="262" width="40" height="30" rx="3" fill="#dc2626"/>
        <rect x="58" y="262" width="40" height="7" fill="#ef4444"/>
        <rect x="75" y="262" width="6" height="30" fill="#fde047"/>
        <path d="M78 262 C70 250 62 256 72 262 M78 262 C86 250 94 256 84 262" fill="none" stroke="#fde047" stroke-width="3" stroke-linecap="round"/>
        <rect x="134" y="268" width="34" height="24" rx="3" fill="#2563eb"/>
        <rect x="134" y="268" width="34" height="6" fill="#3b82f6"/>
        <rect x="148" y="268" width="6" height="24" fill="#ffffff"/>
        <path d="M151 268 C144 258 137 263 146 268 M151 268 C158 258 165 263 156 268" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
        <rect x="100" y="274" width="28" height="18" rx="3" fill="#16a34a"/>
        <rect x="111" y="274" width="5" height="18" fill="#fde047"/>
        <!-- neve no chão -->
        <ellipse cx="${cx}" cy="294" rx="104" ry="6" fill="#ffffff" opacity=".85"/>
    </svg>`;
    }

    // ---------------------------------------------------------- neve
    function começarNeve() {
        if (semMovimento) return;
        const tela = document.createElement('canvas');
        tela.className = 'natal-neve';
        tela.setAttribute('aria-hidden', 'true');
        document.body.appendChild(tela);
        const ctx = tela.getContext('2d');
        let W, H, flocos;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        function medir() {
            W = window.innerWidth; H = window.innerHeight;
            tela.width = W * dpr; tela.height = H * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const qtd = W < 600 ? 18 : 34;   // pouca neve: clima, não tempestade
            flocos = Array.from({ length: qtd }, () => novoFloco(true));
        }
        function novoFloco(espalhar) {
            return {
                x: Math.random() * W,
                y: espalhar ? Math.random() * H : -10,
                r: 1.2 + Math.random() * 2.3,
                v: 0.25 + Math.random() * 0.55,
                fase: Math.random() * Math.PI * 2,
                a: 0.55 + Math.random() * 0.35
            };
        }
        function quadro() {
            ctx.clearRect(0, 0, W, H);
            for (const f of flocos) {
                f.y += f.v;
                f.fase += 0.012;
                f.x += Math.sin(f.fase) * 0.3;
                if (f.y > H + 10) Object.assign(f, novoFloco(false));
                ctx.beginPath();
                ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
                // branco com contorno azulado: aparece no fundo branco e no escuro
                ctx.fillStyle = `rgba(255,255,255,${f.a})`;
                ctx.shadowColor = 'rgba(71,85,105,.55)';
                ctx.shadowBlur = 3;
                ctx.fill();
            }
            requestAnimationFrame(quadro);
        }
        medir();
        window.addEventListener('resize', medir);
        requestAnimationFrame(quadro);
    }

    // ---------------------------------------------------------- música
    // Jingle Bells (refrão), em notas e tempos. 1 = uma batida.
    const N = { C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, C6: 1046.5 };
    const INICIO = [['E5',1],['E5',1],['E5',2],['E5',1],['E5',1],['E5',2],['E5',1],['G5',1],['C5',1.5],['D5',.5],['E5',4]];
    const MEIO   = [['F5',1],['F5',1],['F5',1.5],['F5',.5],['F5',1],['E5',1],['E5',1],['E5',.5],['E5',.5]];
    const MELODIA = [
        ...INICIO, ...MEIO, ['E5',1],['D5',1],['D5',1],['E5',1],['D5',2],['G5',2],
        ...INICIO, ...MEIO, ['G5',1],['G5',1],['F5',1],['D5',1],['C5',4]
    ];
    const BATIDA = 0.3;          // segundos por batida
    const VOLUME = 0.05;         // bem baixinho
    const PAUSA_ENTRE_VOLTAS = 5;

    // A música tenta começar sozinha em todo acesso a cada página.
    //
    // O navegador é quem decide se deixa: Chrome, Edge, Safari e Firefox
    // bloqueiam som automático em site que a pessoa ainda não usou. Nesse
    // caso a caixinha fica "armada" e começa no primeiro clique, toque ou
    // tecla da pessoa na página. Em site que ela visita bastante, o Chrome
    // passa a liberar o som direto. Não há como passar por cima disso.
    //
    // `querTocar` é o que o site quer; `tocando` é o que está soando.
    // O botão desliga só naquela página: no próximo acesso, toca de novo.
    let audio = null, saida = null, tocando = false, querTocar = true, proximaVolta = null;

    function nota(freq, quando, dur) {
        // caixinha de música: ataque rápido, som que vai sumindo
        const o1 = audio.createOscillator(), o2 = audio.createOscillator(), g = audio.createGain();
        o1.type = 'sine'; o1.frequency.value = freq;
        o2.type = 'triangle'; o2.frequency.value = freq * 2;
        const g2 = audio.createGain(); g2.gain.value = 0.18;
        o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(saida);
        const fim = quando + Math.max(dur, 0.25) + 0.9;
        g.gain.setValueAtTime(0.0001, quando);
        g.gain.exponentialRampToValueAtTime(1, quando + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, fim);
        o1.start(quando); o2.start(quando); o1.stop(fim); o2.stop(fim);
    }
    function tocarVolta() {
        if (!tocando) return;
        let t = audio.currentTime + 0.1;
        for (const [n, b] of MELODIA) { nota(N[n], t, b * BATIDA); t += b * BATIDA; }
        const duracao = t - audio.currentTime + PAUSA_ENTRE_VOLTAS;
        proximaVolta = setTimeout(tocarVolta, duracao * 1000);
    }
    function prepararAudio() {
        if (audio) return true;
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return false;
        audio = new Ctx();
        saida = audio.createGain();
        saida.gain.value = VOLUME;
        saida.connect(audio.destination);
        // Começa a tocar no instante em que o navegador libera o som.
        audio.onstatechange = () => {
            if (audio.state === 'running' && querTocar && !tocando) começarVoltas();
        };
        return true;
    }
    function começarVoltas() {
        tocando = true;
        tocarVolta();
        atualizarBotao();
    }
    function ligarMusica() {
        querTocar = true;
        if (!prepararAudio()) return;
        // Se o navegador deixar, fica "running" e o onstatechange (ou a
        // linha abaixo) começa as voltas. Se não deixar, fica esperando.
        const p = audio.resume();
        if (p && p.catch) p.catch(() => {});
        if (audio.state === 'running' && !tocando) começarVoltas();
        atualizarBotao();
    }
    function desligarMusica() {
        querTocar = false;
        tocando = false;
        clearTimeout(proximaVolta);
        if (audio) audio.suspend();
        atualizarBotao();
    }

    let botao;
    function atualizarBotao() {
        if (!botao) return;
        // Aceso enquanto a música toca ou está esperando o navegador liberar.
        botao.classList.toggle('desligada', !(tocando || querTocar));
        const texto = (tocando || querTocar) ? 'Desligar a música de Natal' : 'Tocar a música de Natal';
        botao.setAttribute('aria-label', texto);
        botao.querySelector('.dica').textContent = texto;
    }
    function criarBotao() {
        botao = document.createElement('button');
        botao.type = 'button';
        botao.className = 'natal-musica desligada';
        botao.innerHTML = '<i class="fa-solid fa-music" aria-hidden="true"></i><span class="dica"></span>';
        botao.addEventListener('click', (e) => {
            e.stopPropagation();
            if (querTocar) desligarMusica();
            else ligarMusica();
        });
        document.body.appendChild(botao);

        // Tenta tocar já, ao abrir a página.
        ligarMusica();

        // Se o navegador segurou, o primeiro clique/toque/tecla libera.
        const primeiro = (ev) => {
            if (botao.contains(ev.target)) return;   // o botão cuida de si
            ['pointerdown', 'keydown', 'touchstart'].forEach((t) => document.removeEventListener(t, primeiro, true));
            if (querTocar) ligarMusica();
        };
        ['pointerdown', 'keydown', 'touchstart'].forEach((t) => document.addEventListener(t, primeiro, true));
    }

    // ---------------------------------------------------------- monta tudo
    function montar() {
        const cab = document.querySelector('.main-header');
        if (cab) {
            const luzes = document.createElement('div');
            luzes.className = 'natal-luzes';
            luzes.setAttribute('aria-hidden', 'true');
            cab.appendChild(luzes);
            desenharLuzes(luzes);
            let espera;
            window.addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(() => desenharLuzes(luzes), 150); });
        }

        const logo = document.querySelector('.main-header .logo');
        if (logo) {
            logo.classList.add('natal-logo');
            logo.insertAdjacentHTML('beforeend', GORRO);
        }

        // Árvore à esquerda da logo, dentro do mesmo link.
        if (logo) logo.insertAdjacentHTML('afterbegin', montarArvore());

        // Bolas de Natal embaixo do "+ CADASTRAR ANÚNCIO".
        if (cab) {
            const bolas = document.createElement('img');
            bolas.className = 'natal-bolas';
            bolas.src = (document.querySelector('script[src$="natal.js"]')?.getAttribute('src') || 'assets/js/natal.js')
                .replace('assets/js/natal.js', '') + 'assets/img/natal/bolas-de-natal.png';
            bolas.alt = '';
            bolas.setAttribute('aria-hidden', 'true');
            cab.appendChild(bolas);
            const alinhar = () => {
                const botao = cab.querySelector('.btn-add-listing');
                const c = cab.getBoundingClientRect();
                const b = botao ? botao.getBoundingClientRect() : null;
                if (b && b.width) {
                    // mesma largura e mesmo alinhamento do botão
                    bolas.style.width = b.width + 'px';
                    bolas.style.left = (b.left - c.left) + 'px';
                }
            };
            alinhar();
            let espera2;
            window.addEventListener('resize', () => { clearTimeout(espera2); espera2 = setTimeout(alinhar, 150); });
            window.addEventListener('load', alinhar);
        }


        const rodape = document.querySelector('.main-footer .container') || document.querySelector('.main-footer');
        if (rodape) {
            const p = document.createElement('p');
            p.className = 'natal-boas-festas';
            p.textContent = '🎄 O Guia Comercial Alfenas deseja a você um Feliz Natal e um próspero Ano Novo!';
            rodape.insertBefore(p, rodape.firstChild);
        }

        começarNeve();
        criarBotao();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', montar);
    } else {
        montar();
    }
}());
