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

   Some sozinho depois de 06/01/2027 (Dia de Reis). Para tirar antes,
   basta apagar a linha <script src="assets/js/natal.js"> das páginas.
   ===================================================================== */
(function () {
    const FIM = new Date('2027-01-06T23:59:59');
    if (new Date() > FIM) return;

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
    .natal-gorro { position: absolute; pointer-events: none; width: 17%; max-width: 40px; left: 1%; top: -26%; transform: rotate(-14deg); }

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

    /* Árvore: na ponta direita da faixa amarela, embaixo do botão
       "+ CADASTRAR ANÚNCIO", descendo até quase encostar no banner. */
    .natal-faixa-container { position: relative; }
    .natal-arvore {
        position: absolute; right: 18px; bottom: -40px; width: 92px; height: 112px;
        pointer-events: none; z-index: 2;
        filter: drop-shadow(0 4px 6px rgba(15, 23, 42, .25));
    }
    .natal-arvore .brilho { animation: natal-pisca 2.2s ease-in-out infinite; }
    .natal-arvore .b2 { animation-delay: .5s; }
    .natal-arvore .b3 { animation-delay: 1s; }
    .natal-arvore .b4 { animation-delay: 1.5s; }
    .natal-arvore .estrela { transform-origin: 46px 12px; animation: natal-estrela 3s ease-in-out infinite; }
    @keyframes natal-estrela { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.12); } }
    /* Onde a faixa quebra em duas linhas e centraliza tudo, a árvore
       cairia em cima do texto: some. */
    @media (max-width: 980px) { .natal-arvore { display: none; } }
    @media (prefers-reduced-motion: reduce) {
        .natal-arvore .brilho, .natal-arvore .estrela, .natal-luzes .lampada { animation: none; }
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
    const ARVORE = `<svg class="natal-arvore" viewBox="0 0 92 112" aria-hidden="true">
        <defs>
            <linearGradient id="natalVerde" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#22c55e"/><stop offset="1" stop-color="#15803d"/>
            </linearGradient>
            <linearGradient id="natalVerdeEscuro" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#16a34a"/><stop offset="1" stop-color="#14532d"/>
            </linearGradient>
            <radialGradient id="natalBrilho"><stop offset="0" stop-color="#fef08a"/><stop offset="1" stop-color="#fef08a" stop-opacity="0"/></radialGradient>
        </defs>
        <!-- tronco e vaso -->
        <rect x="40" y="88" width="12" height="9" fill="#78350f"/>
        <path d="M30 96 H62 L58 110 H34 Z" fill="#b91c1c"/>
        <rect x="28" y="94" width="36" height="5" rx="2" fill="#dc2626"/>
        <rect x="28" y="95.5" width="36" height="1.4" fill="#facc15"/>
        <!-- três andares de galhos, de baixo para cima -->
        <path d="M8 90 Q46 80 84 90 L62 60 Q46 66 30 60 Z" fill="url(#natalVerdeEscuro)"/>
        <path d="M14 68 Q46 58 78 68 L58 40 Q46 45 34 40 Z" fill="url(#natalVerde)"/>
        <path d="M22 46 Q46 38 70 46 L46 16 Z" fill="url(#natalVerde)"/>
        <!-- festão dourado -->
        <path d="M24 44 Q46 54 68 42" fill="none" stroke="#facc15" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M17 66 Q46 78 75 64" fill="none" stroke="#facc15" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M11 88 Q46 100 81 86" fill="none" stroke="#facc15" stroke-width="1.8" stroke-linecap="round" opacity=".9"/>
        <!-- bolas -->
        <circle class="brilho" cx="36" cy="36" r="3.2" fill="#ef4444"/>
        <circle class="brilho b2" cx="54" cy="31" r="2.8" fill="#3b82f6"/>
        <circle class="brilho b3" cx="28" cy="58" r="3.4" fill="#facc15"/>
        <circle class="brilho b4" cx="48" cy="55" r="3" fill="#ef4444"/>
        <circle class="brilho" cx="64" cy="57" r="3.2" fill="#a855f7"/>
        <circle class="brilho b2" cx="22" cy="80" r="3.4" fill="#3b82f6"/>
        <circle class="brilho b3" cx="40" cy="78" r="3.2" fill="#ef4444"/>
        <circle class="brilho b4" cx="58" cy="81" r="3.4" fill="#facc15"/>
        <circle class="brilho" cx="72" cy="78" r="3" fill="#ef4444"/>
        <!-- reflexo nas bolas -->
        <g fill="#ffffff" opacity=".7">
            <circle cx="35" cy="35" r=".9"/><circle cx="27" cy="57" r=".9"/><circle cx="21" cy="79" r=".9"/>
            <circle cx="47" cy="54" r=".8"/><circle cx="57" cy="80" r=".9"/><circle cx="63" cy="56" r=".9"/>
        </g>
        <!-- estrela -->
        <circle cx="46" cy="12" r="11" fill="url(#natalBrilho)"/>
        <path class="estrela" d="M46 3 L48.6 9.2 L55.2 9.6 L50.1 13.8 L51.8 20.2 L46 16.6 L40.2 20.2 L41.9 13.8 L36.8 9.6 L43.4 9.2 Z"
              fill="#facc15" stroke="#ca8a04" stroke-width=".8" stroke-linejoin="round"/>
        <!-- presentes -->
        <rect x="64" y="100" width="14" height="11" rx="1.5" fill="#2563eb"/>
        <rect x="70" y="100" width="2.4" height="11" fill="#facc15"/>
        <rect x="64" y="104.5" width="14" height="2.2" fill="#facc15"/>
        <rect x="12" y="102" width="13" height="9" rx="1.5" fill="#db2777"/>
        <rect x="17.3" y="102" width="2.4" height="9" fill="#ffffff"/>
    </svg>`;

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

    let audio = null, saida = null, tocando = false, proximaVolta = null;
    const CHAVE = 'natal-musica';
    function preferencia() { try { return localStorage.getItem(CHAVE); } catch (e) { return null; } }
    function guardar(v) { try { localStorage.setItem(CHAVE, v); } catch (e) {} }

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
    function ligarMusica() {
        if (tocando) return;
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        if (!audio) {
            audio = new Ctx();
            saida = audio.createGain();
            saida.gain.value = VOLUME;
            saida.connect(audio.destination);
        }
        audio.resume();
        tocando = true;
        tocarVolta();
        atualizarBotao();
    }
    function desligarMusica() {
        tocando = false;
        clearTimeout(proximaVolta);
        if (audio) audio.suspend();
        atualizarBotao();
    }

    let botao;
    function atualizarBotao() {
        if (!botao) return;
        botao.classList.toggle('desligada', !tocando);
        const texto = tocando ? 'Desligar a música de Natal' : 'Tocar a música de Natal';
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
            if (tocando) { desligarMusica(); guardar('off'); }
            else { ligarMusica(); guardar('on'); }
        });
        document.body.appendChild(botao);
        atualizarBotao();

        // Primeiro toque/clique/tecla em qualquer lugar liga a música,
        // a menos que a pessoa já tenha desligado antes.
        if (preferencia() !== 'off') {
            const primeiro = () => {
                ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => document.removeEventListener(ev, primeiro, true));
                if (preferencia() !== 'off') ligarMusica();
            };
            ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => document.addEventListener(ev, primeiro, true));
        }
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

        const faixa = document.querySelector('#faixaPromocao .container');
        if (faixa) {
            faixa.classList.add('natal-faixa-container');
            faixa.insertAdjacentHTML('beforeend', ARVORE);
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
