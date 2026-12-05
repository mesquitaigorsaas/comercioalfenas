/* =====================================================================
   Clima de Ano Novo — entra sozinho quando o de Natal sai.

   No ar de 26/12/2026 até 06/01/2027. Fora dessas datas não faz nada.

   O que faz, discreto e sem atrapalhar clique nem rolagem (nada aqui
   recebe o mouse, a não ser o botão da música):
     - cordão de luzinhas douradas e prateadas embaixo do cabeçalho;
     - chapéu de festa na sacolinha da logo;
     - confete fino caindo e, de vez em quando, um fogo de artifício
       pequeno no alto da tela (nada disso para quem pediu ao sistema
       "reduzir movimento");
     - "Feliz 2027" com taças brindando, fixo no canto direito, no
       mesmo lugar onde ficava a árvore de Natal;
     - Auld Lang Syne ("Valsa da Despedida", tradicional, domínio
       público) em caixinha de música, bem baixinho, começando no
       primeiro clique, com botão para ligar e desligar;
     - linha de Feliz Ano Novo no rodapé.

   Para ver antes da data: abra qualquer página com ?tema=anonovo
   no endereço (ex.: comercioalfenas.com.br/?tema=anonovo).
   ===================================================================== */
(function () {
    const INICIO = new Date('2026-12-26T00:00:00');
    const FIM = new Date('2027-01-06T23:59:59');
    const previa = /[?&]tema=anonovo\b/.test(location.search);
    const agora = new Date();
    if (!previa && (agora < INICIO || agora > FIM)) return;

    const semMovimento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ---------------------------------------------------------- estilos
    const css = `
    .ano-luzes { position: absolute; left: 0; right: 0; bottom: -15px; height: 22px; pointer-events: none; }
    .ano-luzes svg { display: block; width: 100%; height: 22px; overflow: visible; }
    .ano-luzes .fio { fill: none; stroke: #a16207; stroke-width: 1.2; opacity: .6; }
    .ano-luzes .bocal { fill: #78716c; }
    .ano-luzes .lampada { animation: ano-pisca 2s ease-in-out infinite; }
    .ano-luzes .c1 { fill: #facc15; filter: drop-shadow(0 0 3px #facc15); }
    .ano-luzes .c2 { fill: #f8fafc; filter: drop-shadow(0 0 3px #e2e8f0); animation-delay: .5s; }
    .ano-luzes .c3 { fill: #fbbf24; filter: drop-shadow(0 0 3px #f59e0b); animation-delay: 1s; }
    .ano-luzes .c4 { fill: #e5e7eb; filter: drop-shadow(0 0 3px #cbd5e1); animation-delay: 1.5s; }
    @keyframes ano-pisca { 0%, 100% { opacity: 1; } 50% { opacity: .35; } }

    .logo.ano-logo { position: relative; }
    /* O chapéu vai na sacolinha, que agora começa depois do 2027
       (66px + 8px de espaço; 51px + 8px até 900px). */
    .ano-chapeu { position: absolute; pointer-events: none; width: 28px; left: 84px; top: -20px; transform: rotate(-12deg); }
    @media (max-width: 900px) { .ano-chapeu { width: 22px; left: 66px; top: -15px; } }

    .ano-ceu { position: fixed; inset: 0; pointer-events: none; z-index: 900; }

    /* "2027" com as taças: no cabeçalho, à esquerda da logo, com a
       mesma altura da imagem da logo (60px; 46px até 900px). Mostra só
       o recorte do 2027 e das taças (viewBox no SVG), proporção 210:190. */
    .ano-2027 {
        display: block; flex: none; pointer-events: none;
        height: 60px; width: 66px;
        filter: drop-shadow(0 2px 3px rgba(15, 23, 42, .2));
    }
    @media (max-width: 900px) { .ano-2027 { height: 46px; width: 51px; } }
    .ano-2027 .brilha { animation: ano-pisca 2.2s ease-in-out infinite; }
    .ano-2027 .faisca { transform-box: fill-box; transform-origin: center; animation: ano-faisca 2.4s ease-in-out infinite; }
    @keyframes ano-faisca { 0%, 100% { opacity: 0; transform: scale(.4); } 50% { opacity: 1; transform: scale(1); } }
    .ano-2027 .bolha { animation: ano-bolha 2.8s ease-in infinite; }
    @keyframes ano-bolha { 0% { transform: translateY(0); opacity: 0; } 15% { opacity: .9; } 100% { transform: translateY(-34px); opacity: 0; } }
    .ano-2027 .taca-esq { transform-box: fill-box; transform-origin: bottom center; animation: ano-brinde-e 3.2s ease-in-out infinite; }
    .ano-2027 .taca-dir { transform-box: fill-box; transform-origin: bottom center; animation: ano-brinde-d 3.2s ease-in-out infinite; }
    @keyframes ano-brinde-e { 0%, 60%, 100% { transform: rotate(0); } 75% { transform: rotate(7deg); } }
    @keyframes ano-brinde-d { 0%, 60%, 100% { transform: rotate(0); } 75% { transform: rotate(-7deg); } }
    @media (prefers-reduced-motion: reduce) {
        .ano-2027 *, .ano-luzes .lampada { animation: none !important; }
    }

    .ano-musica {
        position: fixed; left: 16px; bottom: 16px; z-index: 1003;
        width: 44px; height: 44px; border-radius: 50%;
        border: 2px solid #ffffff; background: #b45309; color: #ffffff;
        box-shadow: 0 4px 14px rgba(0,0,0,.18);
        display: flex; align-items: center; justify-content: center;
        cursor: pointer; font-size: 1.05rem; padding: 0;
        transition: transform .2s, background-color .2s;
    }
    .ano-musica:hover { transform: scale(1.08); }
    .ano-musica.desligada { background: #64748b; }
    .ano-musica.desligada::after {
        content: ''; position: absolute; width: 26px; height: 2px; background: #ffffff;
        transform: rotate(-45deg); border-radius: 2px;
    }
    .ano-musica .dica {
        position: absolute; left: 52px; white-space: nowrap; background: #0f172a; color: #ffffff;
        font-size: .75rem; padding: 6px 10px; border-radius: 6px; opacity: 0; pointer-events: none;
        transition: opacity .2s; font-family: 'Segoe UI', sans-serif;
    }
    .ano-musica:hover .dica, .ano-musica:focus-visible .dica { opacity: 1; }

    .ano-mensagem { text-align: center; color: #fde68a; font-size: .9rem; margin-bottom: 10px; }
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
        let caminho = 'M0,2', lampadas = '';
        for (let i = 0; i < n; i++) {
            const x0 = i * vao, x1 = x0 + vao, meio = x0 + vao / 2;
            caminho += ` Q${meio},14 ${x1},2`;
            lampadas += `<rect class="bocal" x="${meio - 2}" y="7" width="4" height="3" rx="1"/>` +
                `<ellipse class="lampada ${CORES[i % 4]}" cx="${meio}" cy="14" rx="3.6" ry="5.2"/>`;
        }
        caixa.innerHTML = `<svg viewBox="0 0 ${largura} 22" preserveAspectRatio="none" aria-hidden="true">
            <path class="fio" d="${caminho}"/>${lampadas}</svg>`;
    }

    // ---------------------------------------------------------- chapéu de festa
    const CHAPEU = `<svg class="ano-chapeu" viewBox="0 0 40 56" aria-hidden="true">
        <defs><linearGradient id="anoChapeu" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#fde047"/><stop offset="1" stop-color="#d97706"/></linearGradient></defs>
        <path d="M20 6 L36 50 Q20 56 4 50 Z" fill="url(#anoChapeu)"/>
        <path d="M14 22 L27 20 M10 34 L31 32 M7 45 L34 43" stroke="#7c3aed" stroke-width="3" stroke-linecap="round"/>
        <circle cx="20" cy="6" r="5" fill="#ef4444"/>
        <path d="M17 3 L14 -1 M20 1 L20 -4 M23 3 L26 -1" stroke="#ef4444" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`;

    // ---------------------------------------------------------- Feliz 2027
    function montarEnfeite() {
        const FAISCAS = [[22, 40, 6], [208, 30, 7], [14, 150, 5], [216, 140, 6], [30, 250, 5], [204, 238, 6], [118, 8, 5]];
        const faiscas = FAISCAS.map(([x, y, t], k) =>
            `<path class="faisca" style="animation-delay:${(k * 0.33).toFixed(2)}s" d="M${x},${y - t} Q${x},${y} ${x + t},${y} Q${x},${y} ${x},${y + t} Q${x},${y} ${x - t},${y} Q${x},${y} ${x},${y - t} Z" fill="#fde68a"/>`
        ).join('');
        // confetes parados, espalhados
        const CONF = [[40, 22, '#ef4444', 20], [190, 60, '#3b82f6', -30], [60, 130, '#22c55e', 45], [176, 122, '#a855f7', 10],
                      [24, 200, '#f472b6', -20], [206, 196, '#facc15', 35], [96, 30, '#38bdf8', 60], [146, 18, '#f97316', -45]];
        const confetes = CONF.map(([x, y, c, a]) => `<rect x="${x}" y="${y}" width="7" height="3.4" rx="1" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`).join('');
        const bolhas = [[80, 214, 0], [86, 222, .9], [76, 226, 1.7], [150, 214, .4], [156, 224, 1.3], [146, 228, 2.1]]
            .map(([x, y, d]) => `<circle class="bolha" style="animation-delay:${d}s" cx="${x}" cy="${y}" r="1.8" fill="#fff7d6"/>`).join('');

        const taca = (classe, x) => `
            <g class="${classe}">
                <path d="M${x - 15},178 L${x + 15},178 L${x + 11},214 Q${x},226 ${x - 11},214 Z" fill="#ffffff" fill-opacity=".35" stroke="#b45309" stroke-width="2.4"/>
                <path d="M${x - 13},190 L${x + 13},190 L${x + 10.5},213 Q${x},224 ${x - 10.5},213 Z" fill="url(#anoChampanhe)"/>
                <rect x="${x - 2}" y="222" width="4" height="34" fill="#d97706"/>
                <ellipse cx="${x}" cy="258" rx="13" ry="3.5" fill="#d97706"/>
                <path d="M${x - 9},182 L${x - 7},208" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>
            </g>`;

        return `<svg class="ano-2027" viewBox="10 88 210 190" aria-hidden="true">
        <defs>
            <linearGradient id="anoOuro" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#fff7c2"/><stop offset=".45" stop-color="#facc15"/><stop offset=".55" stop-color="#eab308"/><stop offset="1" stop-color="#b45309"/>
            </linearGradient>
            <linearGradient id="anoChampanhe" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#fde68a"/><stop offset="1" stop-color="#f59e0b"/>
            </linearGradient>
            <linearGradient id="anoFita" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#1e293b"/><stop offset="1" stop-color="#0f172a"/>
            </linearGradient>
            <radialGradient id="anoAura"><stop offset="0" stop-color="#fef3c7" stop-opacity=".9"/><stop offset="1" stop-color="#fef3c7" stop-opacity="0"/></radialGradient>
        </defs>
        ${confetes}${faiscas}
        <!-- serpentinas -->
        <path d="M8 96 q10 -12 20 0 t20 0 t20 0" fill="none" stroke="#ef4444" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M162 96 q10 12 20 0 t20 0 t20 0" fill="none" stroke="#3b82f6" stroke-width="2.4" stroke-linecap="round"/>
        <!-- fita FELIZ ANO NOVO -->
        <path d="M14 34 L30 34 L24 46 L30 58 L14 58 Z" fill="#0b1220"/>
        <path d="M216 34 L200 34 L206 46 L200 58 L216 58 Z" fill="#0b1220"/>
        <rect x="24" y="28" width="182" height="34" rx="5" fill="url(#anoFita)" stroke="#facc15" stroke-width="1.6"/>
        <text x="115" y="51" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-weight="800" font-size="15" letter-spacing="2.2" fill="#fde68a">FELIZ ANO NOVO</text>
        <!-- 2027 -->
        <ellipse cx="115" cy="128" rx="100" ry="40" fill="url(#anoAura)"/>
        <text x="115" y="152" text-anchor="middle" font-family="'Arial Black', 'Segoe UI Black', Arial, sans-serif" font-weight="900" font-size="66"
              fill="url(#anoOuro)" stroke="#92400e" stroke-width="1.6" paint-order="stroke">2027</text>
        <path class="brilha" d="M58 104 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z" fill="#ffffff"/>
        <path class="brilha" style="animation-delay:1.1s" d="M170 138 l2.4 5.6 5.6 2.4 -5.6 2.4 -2.4 5.6 -2.4 -5.6 -5.6 -2.4 5.6 -2.4 Z" fill="#ffffff"/>
        <!-- taças brindando -->
        <circle cx="115" cy="180" r="18" fill="url(#anoAura)"/>
        <path class="brilha" d="M115 166 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2 Z" fill="#fef08a"/>
        ${taca('taca-esq', 94)}${taca('taca-dir', 136)}
        ${bolhas}
        <!-- mesa / brilho no chão -->
        <ellipse cx="115" cy="270" rx="88" ry="6" fill="#facc15" opacity=".25"/>
    </svg>`;
    }

    // ---------------------------------------------------------- confete + fogos
    function começarCeu() {
        if (semMovimento) return;
        const tela = document.createElement('canvas');
        tela.className = 'ano-ceu';
        tela.setAttribute('aria-hidden', 'true');
        document.body.appendChild(tela);
        const ctx = tela.getContext('2d');
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const CORES_CONF = ['#facc15', '#f59e0b', '#ef4444', '#3b82f6', '#22c55e', '#a855f7', '#e5e7eb'];
        const CORES_FOGO = ['#facc15', '#fde68a', '#f87171', '#60a5fa', '#ffffff', '#c084fc'];
        let W, H, confetes = [], faiscas = [];

        function medir() {
            W = window.innerWidth; H = window.innerHeight;
            tela.width = W * dpr; tela.height = H * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const qtd = W < 600 ? 14 : 26;   // pouco confete: clima, não chuva
            confetes = Array.from({ length: qtd }, () => novoConfete(true));
        }
        function novoConfete(espalhar) {
            return {
                x: Math.random() * W, y: espalhar ? Math.random() * H : -10,
                w: 4 + Math.random() * 4, h: 2 + Math.random() * 2,
                v: 0.35 + Math.random() * 0.6, giro: Math.random() * Math.PI, vg: (Math.random() - .5) * 0.08,
                fase: Math.random() * Math.PI * 2, cor: CORES_CONF[Math.floor(Math.random() * CORES_CONF.length)]
            };
        }
        function fogo() {
            // um estouro pequeno, no terço de cima da tela
            const x = W * (0.15 + Math.random() * 0.7), y = H * (0.12 + Math.random() * 0.25);
            const cor = CORES_FOGO[Math.floor(Math.random() * CORES_FOGO.length)];
            const n = W < 600 ? 22 : 34;
            for (let i = 0; i < n; i++) {
                const ang = (i / n) * Math.PI * 2, vel = 1.2 + Math.random() * 1.6;
                faiscas.push({ x, y, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel, vida: 1, cor });
            }
            setTimeout(fogo, 6000 + Math.random() * 6000);
        }
        function quadro() {
            ctx.clearRect(0, 0, W, H);
            for (const c of confetes) {
                c.y += c.v; c.fase += 0.02; c.x += Math.sin(c.fase) * 0.4; c.giro += c.vg;
                if (c.y > H + 10) Object.assign(c, novoConfete(false));
                ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.giro);
                ctx.globalAlpha = 0.75; ctx.fillStyle = c.cor;
                ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h * Math.abs(Math.cos(c.fase * 2)) + 0.6);
                ctx.restore();
            }
            for (let i = faiscas.length - 1; i >= 0; i--) {
                const f = faiscas[i];
                f.x += f.vx; f.y += f.vy; f.vy += 0.025; f.vx *= 0.985; f.vy *= 0.985; f.vida -= 0.014;
                if (f.vida <= 0) { faiscas.splice(i, 1); continue; }
                ctx.globalAlpha = f.vida * 0.8;
                ctx.fillStyle = f.cor;
                ctx.beginPath(); ctx.arc(f.x, f.y, 1.7, 0, Math.PI * 2); ctx.fill();
            }
            ctx.globalAlpha = 1;
            requestAnimationFrame(quadro);
        }
        medir();
        window.addEventListener('resize', medir);
        requestAnimationFrame(quadro);
        setTimeout(fogo, 2500);
    }

    // ---------------------------------------------------------- música
    // Auld Lang Syne, em notas e tempos. 1 = uma batida.
    const N = { A4: 440, G4: 392, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, C6: 1046.5 };
    const MELODIA = [
        ['G4',1],
        ['C5',1.5],['C5',.5],['C5',1],['E5',1], ['D5',1.5],['C5',.5],['D5',1],['E5',.5],['D5',.5],
        ['C5',1.5],['C5',.5],['E5',1],['G5',1], ['A5',3],['A5',1],
        ['G5',1.5],['E5',.5],['E5',1],['C5',1], ['D5',1.5],['C5',.5],['D5',1],['E5',.5],['D5',.5],
        ['C5',1.5],['A4',.5],['A4',1],['G4',1], ['C5',3],['A5',1],
        ['G5',1.5],['E5',.5],['E5',1],['C5',1], ['D5',1.5],['C5',.5],['D5',1],['A5',1],
        ['G5',1.5],['E5',.5],['E5',1],['G5',1], ['A5',3],['C6',1],
        ['G5',1.5],['E5',.5],['E5',1],['C5',1], ['D5',1.5],['C5',.5],['D5',1],['E5',.5],['D5',.5],
        ['C5',1.5],['A4',.5],['A4',1],['G4',1], ['C5',4]
    ];
    const BATIDA = 0.4, VOLUME = 0.05, PAUSA = 5;
    let audio = null, saida = null, tocando = false, proxima = null;
    const CHAVE = 'anonovo-musica';
    const pref = () => { try { return localStorage.getItem(CHAVE); } catch (e) { return null; } };
    const guardar = (v) => { try { localStorage.setItem(CHAVE, v); } catch (e) {} };

    function nota(freq, quando, dur) {
        const o1 = audio.createOscillator(), o2 = audio.createOscillator(), g = audio.createGain(), g2 = audio.createGain();
        o1.type = 'sine'; o1.frequency.value = freq;
        o2.type = 'triangle'; o2.frequency.value = freq * 2; g2.gain.value = 0.18;
        o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(saida);
        const fim = quando + Math.max(dur, 0.25) + 0.9;
        g.gain.setValueAtTime(0.0001, quando);
        g.gain.exponentialRampToValueAtTime(1, quando + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, fim);
        o1.start(quando); o2.start(quando); o1.stop(fim); o2.stop(fim);
    }
    function volta() {
        if (!tocando) return;
        let t = audio.currentTime + 0.1;
        for (const [n, b] of MELODIA) { nota(N[n], t, b * BATIDA); t += b * BATIDA; }
        proxima = setTimeout(volta, (t - audio.currentTime + PAUSA) * 1000);
    }
    function ligar() {
        if (tocando) return;
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        if (!audio) { audio = new Ctx(); saida = audio.createGain(); saida.gain.value = VOLUME; saida.connect(audio.destination); }
        audio.resume(); tocando = true; volta(); atualizar();
    }
    function desligar() { tocando = false; clearTimeout(proxima); if (audio) audio.suspend(); atualizar(); }

    let botao;
    function atualizar() {
        if (!botao) return;
        botao.classList.toggle('desligada', !tocando);
        const t = tocando ? 'Desligar a música de Ano Novo' : 'Tocar a música de Ano Novo';
        botao.setAttribute('aria-label', t);
        botao.querySelector('.dica').textContent = t;
    }
    function criarBotao() {
        botao = document.createElement('button');
        botao.type = 'button';
        botao.className = 'ano-musica desligada';
        botao.innerHTML = '<i class="fa-solid fa-music" aria-hidden="true"></i><span class="dica"></span>';
        botao.addEventListener('click', (e) => {
            e.stopPropagation();
            if (tocando) { desligar(); guardar('off'); } else { ligar(); guardar('on'); }
        });
        document.body.appendChild(botao);
        atualizar();
        if (pref() !== 'off') {
            const primeiro = () => {
                ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => document.removeEventListener(ev, primeiro, true));
                if (pref() !== 'off') ligar();
            };
            ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => document.addEventListener(ev, primeiro, true));
        }
    }

    // ---------------------------------------------------------- monta tudo
    function montar() {
        const cab = document.querySelector('.main-header');
        if (cab) {
            const luzes = document.createElement('div');
            luzes.className = 'ano-luzes';
            luzes.setAttribute('aria-hidden', 'true');
            cab.appendChild(luzes);
            desenharLuzes(luzes);
            let espera;
            window.addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(() => desenharLuzes(luzes), 150); });
        }
        const logo = document.querySelector('.main-header .logo');
        if (logo) { logo.classList.add('ano-logo'); logo.insertAdjacentHTML('beforeend', CHAPEU); }

        // "2027" à esquerda da logo, dentro do mesmo link.
        if (logo) logo.insertAdjacentHTML('afterbegin', montarEnfeite());

        const rodape = document.querySelector('.main-footer .container') || document.querySelector('.main-footer');
        if (rodape) {
            const p = document.createElement('p');
            p.className = 'ano-mensagem';
            p.textContent = '✨ O Guia Comercial Alfenas deseja a você um Feliz 2027, cheio de conquistas!';
            rodape.insertBefore(p, rodape.firstChild);
        }

        começarCeu();
        criarBotao();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar);
    else montar();
}());
