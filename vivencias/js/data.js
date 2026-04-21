/* =============================================================
   data.js — Banco de sinais em Libras
   -------------------------------------------------------------
   Cada sinal tem três campos:
     g : caminho/URL da imagem ou GIF do sinal
     o : array com 3 opções de resposta (múltipla escolha)
     c : resposta correta (precisa ser exatamente igual a um dos itens de o)

   Para trocar um sinal, basta editar `g` para apontar para o novo arquivo.
   Exemplo:
     { g: "vivencias/gifs/obrigado.gif", ... }  →  { g: "meus_vivencias/gifs/obrigado2.gif", ... }
============================================================= */

window.MODULES = ['basico', 'alimentos', 'familia', 'cores', 'numeros'];

window.MODULE_INFO = {
    basico:    { num: 1, label: 'Saudações', emoji: '👋' },
    alimentos: { num: 2, label: 'Alimentos', emoji: '🍎' },
    familia:   { num: 3, label: 'Família',   emoji: '👨‍👩‍👧' },
    cores:     { num: 4, label: 'Cores',     emoji: '🎨' },
    numeros:   { num: 5, label: 'Números',   emoji: '🔢' },
};

window.SIGNS = {
    basico: [
        { g: "vivencias/gifs/oi.gif",
          o: ["OI / OLÁ", "TUDO BEM?", "BOM DIA"],     c: "OI / OLÁ" },
        { g: "vivencias/gifs/obrigado.gif",  o: ["OBRIGADO", "DESCULPA", "POR FAVOR"],    c: "OBRIGADO" },
        { g: "vivencias/gifs/por_favor.gif", o: ["DE NADA", "POR FAVOR", "COM LICENÇA"],  c: "POR FAVOR" },
        { g: "vivencias/gifs/desculpa.gif",  o: ["PRAZER", "ENTENDI", "DESCULPA"],        c: "DESCULPA" },
        { g: "vivencias/gifs/tchau.gif",     o: ["ATÉ LOGO", "TCHAU", "BOA NOITE"],       c: "TCHAU" },
    ],
    alimentos: [
        { g: "vivencias/gifs/maca.gif",  o: ["MAÇÃ", "BANANA", "UVA"],    c: "MAÇÃ" },
        { g: "vivencias/gifs/agua.gif",  o: ["SUCO", "ÁGUA", "LEITE"],    c: "ÁGUA" },
        { g: "vivencias/gifs/pao.gif",   o: ["BOLO", "PÃO", "QUEIJO"],    c: "PÃO" },
        { g: "vivencias/gifs/carne.gif", o: ["CARNE", "PEIXE", "OVO"],    c: "CARNE" },
        { g: "vivencias/gifs/doce.gif",  o: ["SALGADO", "DOCE", "AZEDO"], c: "DOCE" },
    ],
    familia: [
        { g: "vivencias/gifs/mae.gif",   o: ["PAI", "MÃE", "AVÓ"],       c: "MÃE" },
        { g: "vivencias/gifs/pai.gif",   o: ["TIO", "PAI", "FILHO"],     c: "PAI" },
        { g: "vivencias/gifs/irmao.gif", o: ["IRMÃO", "PRIMO", "AMIGO"], c: "IRMÃO" },
        { g: "vivencias/gifs/avo.gif",   o: ["AVÔ", "AVÓ", "NETO"],      c: "AVÔ" },
        { g: "vivencias/gifs/bebe.gif",  o: ["HOMEM", "MULHER", "BEBÊ"], c: "BEBÊ" },
    ],
    cores: [
        { g: "vivencias/gifs/azul.gif",     o: ["VERDE", "AZUL", "AMARELO"],    c: "AZUL" },
        { g: "vivencias/gifs/vermelho.gif", o: ["PRETO", "BRANCO", "VERMELHO"], c: "VERMELHO" },
        { g: "vivencias/gifs/verde.gif",    o: ["VERDE", "CINZA", "ROSA"],      c: "VERDE" },
        { g: "vivencias/gifs/amarelo.gif",  o: ["MARROM", "AMARELO", "ROXO"],   c: "AMARELO" },
        { g: "vivencias/gifs/preto.gif",    o: ["BRANCO", "AZUL", "PRETO"],     c: "PRETO" },
    ],
    numeros: [
        { g: "vivencias/gifs/numero_1.gif", o: ["1", "2", "3"], c: "1" },
        { g: "vivencias/gifs/numero_2.gif", o: ["4", "2", "5"], c: "2" },
        { g: "vivencias/gifs/numero_3.gif", o: ["3", "6", "9"], c: "3" },
        { g: "vivencias/gifs/numero_4.gif", o: ["7", "4", "8"], c: "4" },
        { g: "vivencias/gifs/numero_5.gif", o: ["0", "5", "1"], c: "5" },
    ],
};
