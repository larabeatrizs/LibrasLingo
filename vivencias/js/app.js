/* =============================================================
   app.js — Lógica do LibrasLingo
   -------------------------------------------------------------
   Sumário:
     1. Atalhos de DOM
     2. Estado do app
     3. Persistência (localStorage, streak)
     4. Navegação entre telas
     5. Autenticação (login / cadastro)
     6. Menu principal (XP, módulos, dicionário)
     7. Intro do módulo
     8. Lição (exercício de múltipla escolha)
     9. Dicionário de sinais desbloqueados
    10. Efeitos sonoros
    11. Modo escuro
    12. Inicialização
============================================================= */


/* =============================================================
   1. ATALHOS DE DOM
============================================================= */
const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];


/* =============================================================
   2. ESTADO
============================================================= */
const state = {
    username: "",
    totalXP: 0,
    unlockedModules: ['basico'],
    darkMode: false,

    // Modo de autenticação: 'register' ou 'login'
    authMode: 'register',

    // Estado da lição atual
    currentModule: "",
    questions: [],
    introIdx: 0,
    qIdx: 0,
    lives: 3,
    score: 0,
    selected: null,
};


/* =============================================================
   3. PERSISTÊNCIA (localStorage + streak de dias consecutivos)
============================================================= */
const STORAGE = {
    xp:        'libras_xp',
    unlocked:  'libras_unlocked',
    dark:      'libras_dark',
    name:      'libras_name',
    email:     'libras_email',
    pass:      'libras_pass',
    lastDate:  'libras_lastDate',
    streak:    'libras_streak',
};

function loadFromStorage() {
    state.totalXP         = parseInt(localStorage.getItem(STORAGE.xp)) || 0;
    state.unlockedModules = JSON.parse(localStorage.getItem(STORAGE.unlocked)) || ['basico'];
    state.darkMode        = localStorage.getItem(STORAGE.dark) === 'true';
    if (state.darkMode) document.body.classList.add('dark-mode');
}

function saveProgress() {
    localStorage.setItem(STORAGE.xp, state.totalXP);
    localStorage.setItem(STORAGE.unlocked, JSON.stringify(state.unlockedModules));
    renderMenu();
}

function updateStreak() {
    const today = new Date().toDateString();
    const last  = localStorage.getItem(STORAGE.lastDate);
    let streak  = parseInt(localStorage.getItem(STORAGE.streak)) || 0;

    if (last !== today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        streak = (last === yesterday.toDateString()) ? streak + 1 : 1;
        localStorage.setItem(STORAGE.lastDate, today);
        localStorage.setItem(STORAGE.streak, streak);
    }
    $('#streak').textContent = `🔥 ${streak} ${streak === 1 ? 'dia' : 'dias'}`;
}


/* =============================================================
   4. NAVEGAÇÃO
============================================================= */
function showScreen(id) {
    $$('.screen').forEach(s => s.classList.remove('active'));
    $('#' + id).classList.add('active');
    window.scrollTo(0, 0);
}


/* =============================================================
   5. AUTENTICAÇÃO
============================================================= */
function togglePassword() {
    const input = $('#pass');
    const eye   = $('#eye-icon');
    if (input.type === 'password') { input.type = 'text';     eye.textContent = '🙈'; }
    else                           { input.type = 'password'; eye.textContent = '👁️'; }
}

function toggleAuthMode() {
    state.authMode = state.authMode === 'register' ? 'login' : 'register';
    const isLogin  = state.authMode === 'login';
    $('#auth-subtitle').textContent = isLogin ? 'Bem-vindo de volta!' : 'Crie sua conta para começar!';
    $('#btn-auth').textContent      = isLogin ? 'ENTRAR' : 'CRIAR CONTA';
    $('#name').style.display        = isLogin ? 'none' : 'block';
    $('#forgot-pass').style.display = isLogin ? 'block' : 'none';
    $('#auth-toggle-text').textContent = isLogin ? 'Ainda não tem conta?' : 'Já tem uma conta?';
    $('#auth-link').textContent        = isLogin ? 'Cadastrar' : 'Entrar';
}

function handleAuth() {
    const name  = $('#name').value.trim();
    const email = $('#email').value.trim();
    const pass  = $('#pass').value;

    if (state.authMode === 'login') {
        if (email === localStorage.getItem(STORAGE.email) && pass === localStorage.getItem(STORAGE.pass)) {
            state.username = localStorage.getItem(STORAGE.name);
            enterApp();
        } else {
            alert('E-mail ou senha incorretos!');
        }
        return;
    }

    // Cadastro
    if (!name || !email || !pass) { alert('Preencha todos os campos!'); return; }
    localStorage.setItem(STORAGE.name, name);
    localStorage.setItem(STORAGE.email, email);
    localStorage.setItem(STORAGE.pass, pass);
    state.username = name;
    enterApp();
}

function enterApp() {
    loadFromStorage();
    updateStreak();
    $('#user-name').textContent = state.username;
    renderMenu();
    showScreen('screen-menu');
}


/* =============================================================
   6. MENU PRINCIPAL
============================================================= */
function renderMenu() {
    $('#xp-total').textContent = state.totalXP;

    // Progresso geral do curso
    const unlockedCount = state.unlockedModules.length;
    const progress      = (unlockedCount / MODULES.length) * 100;
    $('#course-progress').style.width = progress + '%';
    $('#course-progress-text').textContent =
        unlockedCount === MODULES.length
          ? 'Você dominou todos os módulos! 🎉'
          : `${unlockedCount} de ${MODULES.length} módulos desbloqueados`;

    // Renderizar cada módulo
    const list = $('#modules-list');
    list.innerHTML = '';
    MODULES.forEach((key, idx) => {
        const info    = MODULE_INFO[key];
        const locked  = !state.unlockedModules.includes(key);
        const btn     = document.createElement('button');
        btn.className = `module module--${key}${locked ? ' locked' : ''}`;
        btn.disabled  = locked;
        btn.innerHTML = `
            <div class="module__num">${info.num}</div>
            <div class="module__label">${info.label}</div>
            <div class="module__status">${locked ? '🔒' : info.emoji}</div>
        `;
        if (!locked) btn.addEventListener('click', () => startIntro(key));
        list.appendChild(btn);
    });

    // Conquistas
    if (state.unlockedModules.length > 1) $('#badge-explorer').classList.add('is-active');
}


/* =============================================================
   7. INTRO DO MÓDULO (apresenta os sinais antes do quiz)
============================================================= */
function startIntro(key) {
    state.currentModule = key;
    state.questions     = SIGNS[key];
    state.introIdx      = 0;
    renderIntro();
    showScreen('screen-intro');
}

function renderIntro() {
    const q  = state.questions[state.introIdx];
    const last = state.introIdx === state.questions.length - 1;
    const info = MODULE_INFO[state.currentModule];

    $('#intro-gif').src       = q.g;
    $('#intro-word').textContent = q.c;
    $('#intro-module').textContent = info.label.toUpperCase();
    $('#intro-progress').textContent = `${state.introIdx + 1} / ${state.questions.length}`;

    const btn = $('#btn-intro-next');
    btn.textContent = last ? 'COMEÇAR EXERCÍCIOS' : 'ENTENDI, PRÓXIMO';
    btn.className   = last ? 'btn btn--brand' : 'btn btn--accent';

    // Animação suave ao mudar de sinal
    $('#intro-card').classList.remove('pop');
    void $('#intro-card').offsetWidth;
    $('#intro-card').classList.add('pop');
}

function nextIntro() {
    state.introIdx++;
    if (state.introIdx < state.questions.length) renderIntro();
    else startLesson();
}


/* =============================================================
   8. LIÇÃO (quiz de múltipla escolha)
============================================================= */
function startLesson() {
    state.lives    = 3;
    state.score    = 0;
    state.qIdx     = 0;
    state.selected = null;
    updateHearts();
    renderQuestion();
    showScreen('screen-lesson');
}

function updateHearts() {
    $('#lives').textContent = '❤️'.repeat(state.lives) + '🖤'.repeat(3 - state.lives);
}

function renderQuestion() {
    const q = state.questions[state.qIdx];
    state.selected = null;

    $('#lesson-gif').src = q.g;
    const progress = (state.qIdx / state.questions.length) * 100;
    $('#lesson-bar').style.width = progress + '%';
    $('#btn-verify').style.display = 'block';
    $('#btn-verify').disabled = true;
    $('#feedback').style.display = 'none';

    const container = $('#options');
    container.innerHTML = '';
    q.o.forEach(label => {
        const b = document.createElement('button');
        b.className = 'option';
        b.textContent = label;
        b.addEventListener('click', () => selectOption(b, label));
        container.appendChild(b);
    });
}

function selectOption(btn, label) {
    $$('.option').forEach(x => x.classList.remove('selected'));
    btn.classList.add('selected');
    state.selected = label;
    $('#btn-verify').disabled = false;
}

function verifyAnswer() {
    const correct = state.questions[state.qIdx].c;
    const feedback = $('#feedback');
    $('#btn-verify').style.display = 'none';

    if (state.selected === correct) {
        playSound('correct');
        state.score++;
        state.totalXP += 10;
        feedback.className = 'feedback feedback--correct';
        $('#feedback-msg').textContent = 'Muito bem! +10 XP ✨';
    } else {
        playSound('wrong');
        state.lives--;
        updateHearts();
        feedback.className = 'feedback feedback--wrong';
        $('#feedback-msg').textContent = `Ops! O sinal era: ${correct}`;

        if (state.lives <= 0) {
            setTimeout(() => {
                alert('Vidas esgotadas! Tente de novo.');
                showScreen('screen-menu');
            }, 400);
            return;
        }
    }

    $('#xp-total').textContent = state.totalXP;
    saveProgress();
    feedback.style.display = 'block';
}

function nextQuestion() {
    state.qIdx++;
    if (state.qIdx < state.questions.length) renderQuestion();
    else finishLesson();
}

function finishLesson() {
    if (state.score >= 4) {
        const bonus = (state.score === 5) ? 50 : 20;
        state.totalXP += bonus;
        if (state.score === 5) $('#badge-perfect').classList.add('is-active');

        // Desbloqueia próximo módulo
        const idx = MODULES.indexOf(state.currentModule);
        if (idx < MODULES.length - 1 && !state.unlockedModules.includes(MODULES[idx + 1])) {
            state.unlockedModules.push(MODULES[idx + 1]);
        }
        saveProgress();
        alert(`Incrível! Acertou ${state.score} de 5 e ganhou +${bonus} XP!`);
    } else {
        alert(`Você acertou ${state.score} de 5. Precisa de pelo menos 4 para avançar. Tente de novo!`);
    }
    showScreen('screen-menu');
}


/* =============================================================
   9. DICIONÁRIO
============================================================= */
function showDictionary() {
    const container = $('#dict-list');
    container.innerHTML = '';
    state.unlockedModules.forEach(modKey => {
        SIGNS[modKey].forEach(sign => {
            const card = document.createElement('div');
            card.className = 'dict-card';
            card.innerHTML = `<img src="${sign.g}" alt="${sign.c}"><div class="name">${sign.c}</div>`;
            container.appendChild(card);
        });
    });
    showScreen('screen-dict');
}


/* =============================================================
   10. EFEITOS SONOROS (sintetizados pelo navegador)
============================================================= */
function playSound(type) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx  = new AudioCtx();
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);

    if (type === 'correct') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
        osc.start(); osc.stop(ctx.currentTime + 0.1);
    } else {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(300, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc.start(); osc.stop(ctx.currentTime + 0.2);
    }
}


/* =============================================================
   11. MODO ESCURO
============================================================= */
function toggleDarkMode() {
    state.darkMode = !state.darkMode;
    document.body.classList.toggle('dark-mode', state.darkMode);
    localStorage.setItem(STORAGE.dark, state.darkMode);
    $('#btn-theme').textContent = state.darkMode ? '☀️' : '🌙';
}


/* =============================================================
   12. INICIALIZAÇÃO
============================================================= */
document.addEventListener('DOMContentLoaded', () => {
    // Aplica modo escuro antes de qualquer render pra evitar flash
    if (localStorage.getItem(STORAGE.dark) === 'true') {
        document.body.classList.add('dark-mode');
        state.darkMode = true;
    }

    // Ligação dos botões (tudo via addEventListener, nada de inline onclick)
    $('#btn-auth')         .addEventListener('click', handleAuth);
    $('#auth-link')        .addEventListener('click', e => { e.preventDefault(); toggleAuthMode(); });
    $('#eye-icon')         .addEventListener('click', togglePassword);
    $('#btn-theme')        .addEventListener('click', toggleDarkMode);
    $('#btn-dict')         .addEventListener('click', showDictionary);
    $('#btn-dict-back')    .addEventListener('click', () => showScreen('screen-menu'));
    $('#btn-lesson-close') .addEventListener('click', () => showScreen('screen-menu'));
    $('#btn-intro-close')  .addEventListener('click', () => showScreen('screen-menu'));
    $('#btn-intro-next')   .addEventListener('click', nextIntro);
    $('#btn-verify')       .addEventListener('click', verifyAnswer);
    $('#btn-continue')     .addEventListener('click', nextQuestion);
    $('#btn-theme').textContent = state.darkMode ? '☀️' : '🌙';
});
