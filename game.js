// Banco de palavras em português e inglês com explicação curta para cada rodada
const BANCO_PALAVRAS = [
  { pt: "Pão", en: "bread", dica: "'Bread' significa pão. Ex: I eat bread for breakfast." },
  { pt: "Água", en: "water", dica: "'Water' significa água. Ex: Drink more water!" },
  { pt: "Maçã", en: "apple", dica: "'Apple' significa maçã. Ex: She likes red apples." },
  { pt: "Livro", en: "book", dica: "'Book' significa livro. Ex: Open your English book." },
  { pt: "Cachorro", en: "dog", dica: "'Dog' significa cachorro. Ex: The dog is friendly." },
  { pt: "Gato", en: "cat", dica: "'Cat' significa gato. Ex: The cat sleeps on the sofa." },
  { pt: "Escola", en: "school", dica: "'School' significa escola. Ex: We study at school." },
  { pt: "Amigo", en: "friend", dica: "'Friend' significa amigo. Ex: He is my best friend." },
  { pt: "Casa", en: "house", dica: "'House' significa casa. Ex: My house has a blue door." },
  { pt: "Janela", en: "window", dica: "'Window' significa janela. Ex: Please open the window." },
  { pt: "Cadeira", en: "chair", dica: "'Chair' significa cadeira. Ex: Sit down on the chair." },
  { pt: "Relógio", en: "clock", dica: "'Clock' significa relógio de parede. Ex: Look at the clock." },
  { pt: "Chuva", en: "rain", dica: "'Rain' significa chuva. Ex: I like the sound of rain." },
  { pt: "Estrela", en: "star", dica: "'Star' significa estrela. Ex: Look at that bright star!" },
  { pt: "Vermelho", en: "red", dica: "'Red' significa vermelho. Ex: Stop at the red light." },
  { pt: "Azul", en: "blue", dica: "'Blue' significa azul. Ex: The sky is blue today." },
  { pt: "Verde", en: "green", dica: "'Green' significa verde. Ex: The grass is very green." },
  { pt: "Peixe", en: "fish", dica: "'Fish' significa peixe. Ex: Fish live in the water." },
  { pt: "Leite", en: "milk", dica: "'Milk' significa leite. Ex: A glass of cold milk." },
  { pt: "Sol", en: "sun", dica: "'Sun' significa sol. Ex: The sun is shining." },
  { pt: "Lua", en: "moon", dica: "'Moon' significa lua. Ex: The moon appears at night." },
  { pt: "Árvore", en: "tree", dica: "'Tree' significa árvore. Ex: That tree is very tall." },
  { pt: "Carro", en: "car", dica: "'Car' significa carro. Ex: My father drives a car." },
  { pt: "Porta", en: "door", dica: "'Door' significa porta. Ex: Close the door, please." },
  { pt: "Lápis", en: "pencil", dica: "'Pencil' significa lápis. Ex: Write with a pencil." },
  { pt: "Caderno", en: "notebook", dica: "'Notebook' em inglês significa caderno!" },
  { pt: "Bola", en: "ball", dica: "'Ball' significa bola. Ex: Kick the ball!" },
  { pt: "Cozinha", en: "kitchen", dica: "'Kitchen' significa cozinha. Ex: Mom is in the kitchen." },
  { pt: "Cavalo", en: "horse", dica: "'Horse' significa cavalo. Ex: The horse runs fast." },
  { pt: "Pássaro", en: "bird", dica: "'Bird' significa pássaro. Ex: A yellow bird is singing." }
];

// Estado principal do jogo
const estado = {
  metaAcertos: 5,
  limiteErros: 3,
  acertos: 0,
  erros: 0,
  nivel: 1,
  rodadaBloqueada: false,
  palavraAtual: null,
  palavrasUsadas: [],
  tempoInicioPartida: 0,
  intervaloTempo: null,
  tempoRestanteMs: 0,
  tempoTotalRodadaMs: 6000
};

// Elementos da tela
const telaInicio = document.getElementById("tela-inicio");
const telaJogo = document.getElementById("tela-jogo");
const telaFim = document.getElementById("tela-fim");
const placarBarra = document.getElementById("placar-barra");

const inputMeta = document.getElementById("meta-acertos");
const valorMeta = document.getElementById("valor-meta");
const inputErros = document.getElementById("limite-erros");
const valorErros = document.getElementById("valor-erros");

const textoAcertos = document.getElementById("texto-acertos");
const textoErros = document.getElementById("texto-erros");
const textoNivel = document.getElementById("texto-nivel");

const palavraAlvo = document.getElementById("palavra-alvo");
const barraTempo = document.getElementById("barra-tempo");
const caixaFeedback = document.getElementById("caixa-feedback");
const arenaBaloes = document.getElementById("arena-baloes");

// --- Contrato de comunicação com o portal (vrgame) ---
function enviarAlturaPortal() {
  const altura = document.documentElement.scrollHeight;
  window.parent.postMessage({ type: "vrgame:resize", height: altura }, "*");
}

function aplicarTema(tema) {
  if (tema === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
  } else {
    document.documentElement.removeAttribute("data-theme");
  }
}

function alternarTelaCheia() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen().catch(() => {});
  }
}

window.addEventListener("message", (evento) => {
  const dados = evento.data;
  if (!dados || typeof dados !== "object") return;

  if (dados.type === "vrgame:theme") {
    aplicarTema(dados.theme === "dark" ? "dark" : "light");
  }

  if (dados.type === "vrgame:fullscreen") {
    alternarTelaCheia();
  }
});

window.addEventListener("resize", enviarAlturaPortal);

// --- Controles da tela inicial ---
function atualizarValoresConfig() {
  estado.metaAcertos = Number(inputMeta.value);
  estado.limiteErros = Number(inputErros.value);
  valorMeta.textContent = estado.metaAcertos;
  valorErros.textContent = estado.limiteErros;
}

document.getElementById("diminuir-meta").addEventListener("click", () => {
  if (Number(inputMeta.value) > 1) {
    inputMeta.value = Number(inputMeta.value) - 1;
    atualizarValoresConfig();
  }
});

document.getElementById("aumentar-meta").addEventListener("click", () => {
  if (Number(inputMeta.value) < 10) {
    inputMeta.value = Number(inputMeta.value) + 1;
    atualizarValoresConfig();
  }
});

document.getElementById("diminuir-erros").addEventListener("click", () => {
  if (Number(inputErros.value) > 1) {
    inputErros.value = Number(inputErros.value) - 1;
    atualizarValoresConfig();
  }
});

document.getElementById("aumentar-erros").addEventListener("click", () => {
  if (Number(inputErros.value) < 10) {
    inputErros.value = Number(inputErros.value) + 1;
    atualizarValoresConfig();
  }
});

inputMeta.addEventListener("input", atualizarValoresConfig);
inputErros.addEventListener("input", atualizarValoresConfig);

document.getElementById("botao-tema").addEventListener("click", () => {
  const ehEscuro = document.documentElement.getAttribute("data-theme") === "dark";
  aplicarTema(ehEscuro ? "light" : "dark");
});

document.getElementById("botao-tela-cheia").addEventListener("click", alternarTelaCheia);

document.getElementById("botao-comecar").addEventListener("click", iniciarPartida);
document.getElementById("botao-jogar-novamente").addEventListener("click", voltarParaInicio);

// --- Lógica do jogo ---
function iniciarPartida() {
  atualizarValoresConfig();
  estado.acertos = 0;
  estado.erros = 0;
  estado.nivel = 1;
  estado.palavrasUsadas = [];
  estado.tempoInicioPartida = Date.now();

  telaInicio.hidden = true;
  telaFim.hidden = true;
  telaJogo.hidden = false;
  placarBarra.hidden = false;

  atualizarPlacar();
  iniciarNovaRodada();
  enviarAlturaPortal();
}

function voltarParaInicio() {
  limparTemporizador();
  telaFim.hidden = true;
  telaJogo.hidden = true;
  placarBarra.hidden = true;
  telaInicio.hidden = false;
  enviarAlturaPortal();
}

function atualizarPlacar() {
  // Aumenta o nível a cada 2 acertos para subir a dificuldade aos poucos
  estado.nivel = Math.floor(estado.acertos / 2) + 1;

  textoAcertos.textContent = `${estado.acertos} / ${estado.metaAcertos}`;
  textoErros.textContent = `${estado.erros} / ${estado.limiteErros}`;
  textoNivel.textContent = estado.nivel;
}

function sortearPalavra() {
  let disponiveis = BANCO_PALAVRAS.filter(
    (item) => !estado.palavrasUsadas.includes(item.en)
  );

  if (disponiveis.length === 0) {
    estado.palavrasUsadas = [];
    disponiveis = [...BANCO_PALAVRAS];
  }

  const sorteada = disponiveis[Math.floor(Math.random() * disponiveis.length)];
  estado.palavrasUsadas.push(sorteada.en);
  return sorteada;
}

function sortearDistratores(palavraCerta, quantidade) {
  const outras = BANCO_PALAVRAS.filter((item) => item.en !== palavraCerta.en);
  const embaralhadas = outras.sort(() => Math.random() - 0.5);
  return embaralhadas.slice(0, quantidade);
}

function iniciarNovaRodada() {
  limparTemporizador();
  estado.rodadaBloqueada = false;

  const alvo = sortearPalavra();
  estado.palavraAtual = alvo;
  palavraAlvo.textContent = alvo.pt;

  caixaFeedback.className = "caixa-feedback";
  caixaFeedback.textContent = "Mire e clique no balão com a tradução certa!";

  // Dificuldade progressiva: mais balões e menos tempo conforme o nível sobe
  const quantidadeBaloes = Math.min(3 + Math.floor((estado.nivel - 1) / 2), 6);
  estado.tempoTotalRodadaMs = Math.max(6500 - (estado.nivel - 1) * 650, 3200);
  estado.tempoRestanteMs = estado.tempoTotalRodadaMs;

  const opcoes = [alvo, ...sortearDistratores(alvo, quantidadeBaloes - 1)];
  opcoes.sort(() => Math.random() - 0.5);

  desenharBaloes(opcoes);
  iniciarTemporizador();
}

function desenharBaloes(opcoes) {
  arenaBaloes.innerHTML = "";

  const larguraArena = arenaBaloes.clientWidth || 600;
  const alturaArena = arenaBaloes.clientHeight || 340;
  const tamanhoBalao = larguraArena < 480 ? 82 : 94;
  const margem = 14;
  const posicoesOcupadas = [];

  opcoes.forEach((opcao, indice) => {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = `balao cor-${(indice % 4) + 1}`;
    botao.textContent = opcao.en;
    botao.dataset.palavra = opcao.en;

    // Procura uma posição livre na arena para um balão não tampar o outro
    let posX = margem;
    let posY = margem;
    let encontrouEspaco = false;

    for (let tentativa = 0; tentativa < 80; tentativa++) {
      const maxX = Math.max(margem, larguraArena - tamanhoBalao - margem);
      const maxY = Math.max(margem, alturaArena - tamanhoBalao - margem);

      const candX = Math.floor(Math.random() * (maxX - margem + 1)) + margem;
      const candY = Math.floor(Math.random() * (maxY - margem + 1)) + margem;

      const bateuEmOutro = posicoesOcupadas.some((pos) => {
        const dx = pos.x - candX;
        const dy = pos.y - candY;
        const distancia = Math.hypot(dx, dy);
        return distancia < tamanhoBalao + 10;
      });

      if (!bateuEmOutro) {
        posX = candX;
        posY = candY;
        encontrouEspaco = true;
        break;
      }
    }

    // Caso a tela seja muito estreita, organiza em grade simples
    if (!encontrouEspaco) {
      const colunas = Math.max(2, Math.floor(larguraArena / (tamanhoBalao + 12)));
      const col = indice % colunas;
      const lin = Math.floor(indice / colunas);
      posX = margem + col * (tamanhoBalao + 10);
      posY = margem + lin * (tamanhoBalao + 10);
    }

    posicoesOcupadas.push({ x: posX, y: posY });

    botao.style.left = `${posX}px`;
    botao.style.top = `${posY}px`;
    botao.style.animationDelay = `${indice * 0.25}s`;

    botao.addEventListener("click", () => verificarEscolha(botao, opcao));
    arenaBaloes.appendChild(botao);
  });
}

function iniciarTemporizador() {
  barraTempo.style.width = "100%";
  barraTempo.style.backgroundColor = "var(--cor-primaria)";

  const passoMs = 50;
  estado.intervaloTempo = setInterval(() => {
    estado.tempoRestanteMs -= passoMs;
    const percentual = Math.max(0, (estado.tempoRestanteMs / estado.tempoTotalRodadaMs) * 100);
    barraTempo.style.width = `${percentual}%`;

    if (percentual < 30) {
      barraTempo.style.backgroundColor = "var(--cor-erro)";
    }

    if (estado.tempoRestanteMs <= 0) {
      tratarTempoEsgotado();
    }
  }, passoMs);
}

function limparTemporizador() {
  if (estado.intervaloTempo) {
    clearInterval(estado.intervaloTempo);
    estado.intervaloTempo = null;
  }
}

function destacarBalaoCerto() {
  const todosBaloes = arenaBaloes.querySelectorAll(".balao");
  todosBaloes.forEach((balao) => {
    if (balao.dataset.palavra === estado.palavraAtual.en) {
      balao.classList.add("correto-revelado");
    }
  });
}

function verificarEscolha(botaoClicado, opcaoEscolhida) {
  if (estado.rodadaBloqueada) return;
  estado.rodadaBloqueada = true;
  limparTemporizador();

  if (opcaoEscolhida.en === estado.palavraAtual.en) {
    estado.acertos += 1;
    botaoClicado.classList.add("correto-revelado");
    caixaFeedback.className = "caixa-feedback acerto";
    caixaFeedback.textContent = `Acertou! ${estado.palavraAtual.dica}`;
  } else {
    estado.erros += 1;
    botaoClicado.classList.add("errado-clicado");
    destacarBalaoCerto();
    caixaFeedback.className = "caixa-feedback erro";
    caixaFeedback.textContent = `Ops! Você clicou em "${opcaoEscolhida.en}". ${estado.palavraAtual.dica}`;
  }

  atualizarPlacar();
  avancarOuFinalizar();
}

function tratarTempoEsgotado() {
  if (estado.rodadaBloqueada) return;
  estado.rodadaBloqueada = true;
  limparTemporizador();

  estado.erros += 1;
  destacarBalaoCerto();
  caixaFeedback.className = "caixa-feedback erro";
  caixaFeedback.textContent = `Tempo esgotado! ${estado.palavraAtual.dica}`;

  atualizarPlacar();
  avancarOuFinalizar();
}

function avancarOuFinalizar() {
  const venceu = estado.acertos >= estado.metaAcertos;
  const perdeu = estado.erros >= estado.limiteErros;

  setTimeout(() => {
    if (venceu || perdeu) {
      finalizarPartida(venceu);
    } else {
      iniciarNovaRodada();
    }
  }, 1550);
}

function finalizarPartida(venceu) {
  limparTemporizador();
  const tempoEmMs = Date.now() - estado.tempoInicioPartida;
  const segundos = (tempoEmMs / 1000).toFixed(1);

  telaJogo.hidden = true;
  telaFim.hidden = false;

  const tituloResultado = document.getElementById("titulo-resultado");
  const mensagemResultado = document.getElementById("mensagem-resultado");

  if (venceu) {
    tituloResultado.textContent = "Parabéns! Meta alcançada!";
    mensagemResultado.textContent = `Você acertou ${estado.acertos} palavras antes de atingir o limite de ${estado.limiteErros} erros.`;
  } else {
    tituloResultado.textContent = "Fim de treino!";
    mensagemResultado.textContent = `Você atingiu o limite de ${estado.limiteErros} erros. Tente de novo para bater sua meta de ${estado.metaAcertos} acertos!`;
  }

  document.getElementById("final-acertos").textContent = `${estado.acertos} / ${estado.metaAcertos}`;
  document.getElementById("final-erros").textContent = `${estado.erros} / ${estado.limiteErros}`;
  document.getElementById("final-tempo").textContent = `${segundos}s`;

  // Envia o resultado final para o portal conforme o contrato
  window.parent.postMessage(
    {
      type: "vrgame:finish",
      score: estado.acertos,
      maxScore: estado.metaAcertos,
      timeMs: tempoEmMs,
      detail: { jogo: "aimx" }
    },
    "*"
  );

  enviarAlturaPortal();
}

// Inicialização ao carregar a página
window.addEventListener("load", () => {
  if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    aplicarTema("dark");
  }
  window.parent.postMessage({ type: "vrgame:ready" }, "*");
  enviarAlturaPortal();
});