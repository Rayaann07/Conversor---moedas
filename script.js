// Elementos do DOM
const inputValor = document.getElementById('valor');
const selectOrigem = document.getElementById('moeda-origem');
const selectDestino = document.getElementById('moeda-destino');
const btnInverter = document.getElementById('btn-inverter');
const btnCopiar = document.getElementById('btn-copiar');
const textoResultado = document.getElementById('texto-resultado');
const taxaInfo = document.getElementById('taxa-info');

// URLs da API
const API_URL = 'https://api.exchangerate-api.com/v4/latest';

// Cache de taxas de câmbio
let taxasCache = {};
let ultimaAtualizacao = 0;

/**
 * Busca as taxas de câmbio da API
 * @param {string} moeda - Código da moeda (ex: USD, BRL)
 */
async function buscarTaxas(moeda) {
    try {
        const response = await fetch(`${API_URL}/${moeda}`);
        if (!response.ok) throw new Error('Erro na API');
        const data = await response.json();
        taxasCache[moeda] = data.rates;
        ultimaAtualizacao = Date.now();
        return data.rates;
    } catch (erro) {
        console.error('Erro ao buscar taxas:', erro);
        taxaInfo.textContent = '❌ Erro ao carregar taxas. Tente novamente.';
        return null;
    }
}

/**
 * Converte o valor entre duas moedas
 */
async function converter() {
    const valor = parseFloat(inputValor.value) || 0;
    const origem = selectOrigem.value;
    const destino = selectDestino.value;

    // Se as moedas são iguais
    if (origem === destino) {
        atualizarResultado(valor, valor, origem, destino, 1);
        return;
    }

    // Tenta usar o cache, senão busca da API
    let taxas = taxasCache[origem];
    if (!taxas) {
        taxaInfo.textContent = '⏳ Carregando taxas...';
        taxas = await buscarTaxas(origem);
    }

    if (taxas && taxas[destino]) {
        const taxa = taxas[destino];
        const valorConvertido = (valor * taxa).toFixed(2);
        atualizarResultado(valor, valorConvertido, origem, destino, taxa);
    }
}

/**
 * Atualiza a exibição do resultado na tela
 */
function atualizarResultado(valor, convertido, origem, destino, taxa) {
    document.getElementById('valor-origem').textContent = 
        parseFloat(valor).toLocaleString('pt-BR', { minimumFractionDigits: 2 });
    document.getElementById('moeda-origem-texto').textContent = origem;
    document.getElementById('valor-convertido').textContent = 
        parseFloat(convertido).toLocaleString('pt-BR', { minimumFractionDigits: 2 });
    document.getElementById('moeda-destino-texto').textContent = destino;
    
    // Atualiza a taxa
    const taxaFormatada = parseFloat(taxa).toFixed(4);
    taxaInfo.textContent = `Taxa: 1 ${origem} = ${taxaFormatada} ${destino}`;
}

/**
 * Inverte as moedas de origem e destino
 */
function inverterMoedas() {
    const temp = selectOrigem.value;
    selectOrigem.value = selectDestino.value;
    selectDestino.value = temp;
    
    // Limpa o cache para forçar nova busca
    taxasCache = {};
    
    converter();
}

/**
 * Copia o resultado para a área de transferência
 */
function copiarResultado() {
    const texto = textoResultado.innerText;
    navigator.clipboard.writeText(texto).then(() => {
        // Feedback visual
        btnCopiar.textContent = '✓ Copiado!';
        btnCopiar.classList.add('copiado');
        
        setTimeout(() => {
            btnCopiar.textContent = 'Copiar Resultado';
            btnCopiar.classList.remove('copiado');
        }, 2000);
    }).catch(err => {
        console.error('Erro ao copiar:', err);
    });
}

// Event Listeners
inputValor.addEventListener('input', converter);
selectOrigem.addEventListener('change', converter);
selectDestino.addEventListener('change', converter);
btnInverter.addEventListener('click', inverterMoedas);
btnCopiar.addEventListener('click', copiarResultado);

// Carrega as taxas ao iniciar
window.addEventListener('DOMContentLoaded', converter);
