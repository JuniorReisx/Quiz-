// quiz_logic.js — sem import (perguntas é variável global via <script src>)

let perguntaAtual = 0;
let tempoPorPergunta = 30;
let tempoRestante = tempoPorPergunta;
let intervalId;
let pontuacao = 0;
let perguntasAcertadas = 0;

document.addEventListener('DOMContentLoaded', () => {
    const contagemRegressivaDiv = document.getElementById('contagemRegressiva');
    contagemRegressivaDiv.style.display = 'flex';

    const iniciarContagemBtn = document.getElementById('iniciarContagemBtn');
    iniciarContagemBtn.addEventListener('click', iniciarContagemRegressivaManual);
});

function iniciarContagemRegressivaManual() {
    const iniciarContagemBtn = document.getElementById('iniciarContagemBtn');
    iniciarContagemBtn.style.display = 'none';
    iniciarContagemRegressiva();
}

window.iniciarContagemRegressivaManual = iniciarContagemRegressivaManual;

function mostrarNivelDaPergunta(pergunta) {
    const elementoNivel = document.getElementById('nivel');
    elementoNivel.innerHTML = '';

    const nivelNome = document.createElement('span');
    nivelNome.className = 'nivel_nome';
    nivelNome.textContent = `Nível: ${pergunta.nivel}`;
    elementoNivel.appendChild(nivelNome);

    if (perguntaAtual <= 3) {
        nivelNome.classList.add('verde');
    } else if (perguntaAtual <= 7) {
        nivelNome.classList.add('amarelo');
    } else {
        nivelNome.classList.add('vermelho');
    }
}

function mostrarNumeroDaPergunta(perguntaObj) {
    const elementoNumero = document.getElementById('questao_numero');
    elementoNumero.innerHTML = '';

    const indice = perguntas.indexOf(perguntaObj);

    const numeroQuestao = document.createElement('span');
    numeroQuestao.className = 'numero_questao';
    numeroQuestao.textContent = `${indice + 1} / ${perguntas.length}`;
    elementoNumero.appendChild(numeroQuestao);
}

function exibirPergunta() {
    const { pergunta, alternativas } = perguntas[perguntaAtual];
    document.getElementById("Questoes").textContent = pergunta;

    const alternativasEmbaralhadas = [...alternativas].sort(() => Math.random() - 0.5);
    const alternativasLista = document.querySelector(".alternativas-lista");

    const nivelPergunta = perguntas[perguntaAtual];
    mostrarNivelDaPergunta(nivelPergunta);
    mostrarNumeroDaPergunta(nivelPergunta);

    alternativasLista.innerHTML = alternativasEmbaralhadas.map((alternativa, index) => `
        <li class="alternativa">
            <input type="radio" name="opcaoResposta" class="btn-radio" aria-label="Option button" id="opcao${index + 1}" />
            <label for="opcao${index + 1}" class="alternativa-label">
                <div class="alternativa_letra">
                    <img width="30" height="30" src="https://img.icons8.com/color/48/${String.fromCharCode(97 + index)}-cute.png" alt="${String.fromCharCode(97 + index)}"/>
                </div>
                <div class="alternativa_texto">${alternativa}</div>
            </label>
        </li>
    `).join('');

    tempoRestante = tempoPorPergunta;

    // Remove listeners antigos clonando os botões
    const verificarRespostaBtn = document.getElementById('verificarResposta');
    const pausarRetomarBtn = document.getElementById('pausarQuiz');

    const novoVerificar = verificarRespostaBtn.cloneNode(true);
    const novoPausar = pausarRetomarBtn.cloneNode(true);

    verificarRespostaBtn.parentNode.replaceChild(novoVerificar, verificarRespostaBtn);
    pausarRetomarBtn.parentNode.replaceChild(novoPausar, pausarRetomarBtn);

    novoVerificar.addEventListener('click', verificarResposta);
    novoPausar.addEventListener('click', pausarRetomarQuiz);

    iniciarContador();
}

function showToast(message) {
    const toastContainer = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toastContainer.appendChild(toast);

    setTimeout(() => { toast.style.opacity = '1'; }, 100);
    setTimeout(() => { toast.style.opacity = '0'; }, 3000);
    setTimeout(() => { toast.remove(); }, 3300);
}

function verificarResposta() {
    const respostaUsuario = document.querySelector('input[name="opcaoResposta"]:checked');

    if (!respostaUsuario) {
        showToast('Por favor, selecione uma alternativa.');
        return;
    }

    const respostaCorreta = perguntas[perguntaAtual].resposta;
    const respostaCorretaUsuario = respostaUsuario.nextElementSibling.querySelector('.alternativa_texto').textContent === respostaCorreta;

    if (respostaCorretaUsuario) {
        const pontosMaximos = 100;
        const pontosPorSegundo = pontosMaximos / tempoPorPergunta;
        const pontuacaoPergunta = Math.max(1, Math.ceil(pontosMaximos - pontosPorSegundo * (tempoPorPergunta - tempoRestante)));
        pontuacao += pontuacaoPergunta;

        contarPerguntasAcertadas();

        perguntaAtual++;

        if (perguntaAtual < perguntas.length) {
            showToast('Resposta correta!');
            tempoRestante = tempoPorPergunta;
            exibirPergunta();
            iniciarContador();
        } else {
            showToast('Você ganhou, parabéns!');
            encerrarQuiz(true);
        }
    } else {
        showToast('Resposta incorreta. Você perdeu!');
        encerrarQuiz(false);
    }
}

function contarPerguntasAcertadas() {
    perguntasAcertadas++;
}

function iniciarContador() {
    clearInterval(intervalId);
    const display = document.querySelector('#timer');
    exibirTempo(display);

    intervalId = setInterval(() => {
        atualizarCorTimer(tempoRestante, display);

        if (tempoRestante <= 0) {
            clearInterval(intervalId);
            encerrarQuiz(false);
        } else {
            tempoRestante--;
            exibirTempo(display);
        }
    }, 1000);
}

function atualizarCorTimer(timer, display) {
    display.classList.remove('vermelho', 'amarelo', 'verde');

    if (timer <= 60 / 6) {
        display.classList.add('vermelho');
    } else if (timer <= 60 / 4) {
        display.classList.add('amarelo');
    } else {
        display.classList.add('verde');
    }
}

function pausarRetomarQuiz() {
    const overlay = document.getElementById('overlay');
    const retomarButton = document.getElementById('retomar');
    const recomeçarButton = document.getElementById('recomeçar');
    const sairButton = document.getElementById('sair');

    if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
        overlay.style.display = 'flex';
        retomarButton.classList.remove('hidden');
        recomeçarButton.classList.remove('hidden');
        sairButton.classList.remove('hidden');
    } else {
        overlay.style.display = 'none';
        iniciarContador();
    }
}

function retomarQuiz() {
    const overlay = document.getElementById('overlay');
    overlay.style.display = 'none';
    iniciarContador();
}

window.retomarQuiz = retomarQuiz;

function recomeçarQuiz() {
    perguntaAtual = 0;
    pontuacao = 0;
    perguntasAcertadas = 0;
    tempoRestante = tempoPorPergunta;
    const overlay = document.getElementById('overlay');
    overlay.style.display = 'none';
    exibirPergunta();
}

window.recomeçarQuiz = recomeçarQuiz;

function sairQuiz() {
    const confirmacao = confirm('Tem certeza que deseja sair do quiz? Sua pontuação não será salva.');
    if (confirmacao) {
        window.location.href = '/index.html';
    }
}

window.sairQuiz = sairQuiz;

function encerrarQuiz(venceu) {
    clearInterval(intervalId);
    intervalId = null;

    const telaSucesso = document.getElementById('telaSucesso');
    const telaDerrota = document.getElementById('telaDerrota');
    const quizContainer = document.querySelector('.quiz_container');

    quizContainer.style.display = 'none';

    if (venceu) {
        telaSucesso.style.display = 'flex';
    } else {
        const resultado = document.getElementById('resultadoPerguntasAcertadas');
        resultado.textContent = `Você acertou ${perguntasAcertadas} de ${perguntas.length} perguntas.`;
        telaDerrota.style.display = 'flex';
    }

    setTimeout(() => {
        window.location.href = '/index.html';
    }, 4000);
}

function exibirTempo(display) {
    const minutes = parseInt(tempoRestante / 60, 10);
    const seconds = parseInt(tempoRestante % 60, 10);
    display.textContent = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
}

function iniciarContagemRegressiva() {
    const contagemRegressivaSpan = document.getElementById('contagemRegressivaSpan');
    const contagemDiv = document.getElementById('contagemRegressiva');
    let contagem = 3;

    contagemRegressivaSpan.textContent = contagem;

    const intervalIdContagem = setInterval(() => {
        contagem--;

        if (contagem <= 0) {
            clearInterval(intervalIdContagem);
            contagemDiv.style.display = 'none';
            exibirPergunta();
        } else {
            contagemRegressivaSpan.textContent = contagem;
        }
    }, 1000);
}
