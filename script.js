
// ==========================================
// MEU CONTROLE DE GASTOS
// ==========================================

// 1. SELECIONANDO OS ELEMENTOS HTML

const formulario = document.getElementById("formularioGasto");

const campoId = document.getElementById("idGasto");
const campoDescricao = document.getElementById("descricao");
const campoValor = document.getElementById("valor");
const campoCategoria = document.getElementById("categoria");
const campoData = document.getElementById("data");

const listaGastos = document.getElementById("listaGastos");

const filtroMes = document.getElementById("filtroMes");
const filtroAno = document.getElementById("filtroAno");
const filtroCategoria = document.getElementById("filtroCategoria");

const totalGastos = document.getElementById("totalGastos");
const quantidadeGastos = document.getElementById("quantidadeGastos");
const maiorGasto = document.getElementById("maiorGasto");

const mensagemVazia = document.getElementById("mensagemVazia");
const resumoCategorias = document.getElementById("resumoCategorias");

const botaoSalvar = document.getElementById("botaoSalvar");
const botaoCancelar = document.getElementById("botaoCancelar");
const tituloFormulario = document.getElementById("tituloFormulario");

// 2. CARREGANDO OS DADOS DO LOCALSTORAGE

let gastos = [];

try {
    gastos = JSON.parse(localStorage.getItem("meusGastos")) || [];

    if (!Array.isArray(gastos)) {
        gastos = [];
    }
} catch (erro) {
    console.error("Não foi possível recuperar os gastos:", erro);
    gastos = [];
}

// 3. FUNÇÕES AUXILIARES

function salvarDados() {
    try {
        localStorage.setItem("meusGastos", JSON.stringify(gastos));
    } catch (erro) {
        alert("Não foi possível salvar os dados no navegador.");
        console.error(erro);
    }
}

function formatarMoeda(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function formatarData(data) {
    const [ano, mes, dia] = data.split("-");
    return `${dia}/${mes}/${ano}`;
}

function obterDespesasFiltradas() {
    const mesEscolhido = filtroMes.value;
    const anoEscolhido = filtroAno.value;
    const categoriaEscolhida = filtroCategoria.value;

    return gastos.filter(gasto => {

        const [ano, mes] = gasto.data.split("-");

        const correspondeMes =
            mesEscolhido === "todos" ||
            Number(mes) === Number(mesEscolhido);

        const correspondeAno =
            anoEscolhido === "todos" ||
            ano === anoEscolhido;

        const correspondeCategoria =
            categoriaEscolhida === "todas" ||
            gasto.categoria === categoriaEscolhida;

        return correspondeMes &&
               correspondeAno &&
               correspondeCategoria;
    });
}

// 4. CADASTRAR UMA NOVA DESPESA

formulario.addEventListener("submit", function(evento) {

    evento.preventDefault();

    const descricao = campoDescricao.value.trim();
    const valor = Number(campoValor.value);
    const categoria = campoCategoria.value;
    const data = campoData.value;

    if (!descricao || !categoria || !data ||
        !Number.isFinite(valor) || valor <= 0) {

        alert("Preencha todos os campos corretamente.");
        return;
    }

    const idAtual = campoId.value;

    if (idAtual) {

        // EDITAR DESPESA EXISTENTE

        gastos = gastos.map(gasto => {

            if (gasto.id === idAtual) {
                return {
                    ...gasto,
                    descricao: descricao,
                    valor: valor,
                    categoria: categoria,
                    data: data
                };
            }

            return gasto;
        });

        alert("Despesa atualizada com sucesso!");

    } else {

        // CADASTRAR NOVA DESPESA

        const novaDespesa = {
            id: crypto.randomUUID(),
            descricao: descricao,
            valor: valor,
            categoria: categoria,
            data: data
        };

        gastos.push(novaDespesa);

        alert("Despesa cadastrada com sucesso!");
    }

    salvarDados();
    cancelarEdicao();
    atualizarAplicacao();
});

// 5. MOSTRAR AS DESPESAS NA TABELA

function mostrarGastos() {

    const despesas = obterDespesasFiltradas();

    listaGastos.replaceChildren();

    mensagemVazia.hidden = despesas.length > 0;

    despesas.sort((a, b) => b.data.localeCompare(a.data));

    despesas.forEach(gasto => {

        const linha = document.createElement("tr");

        const colunaDescricao = document.createElement("td");
        colunaDescricao.textContent = gasto.descricao;

        const colunaCategoria = document.createElement("td");
        colunaCategoria.textContent = gasto.categoria;

        const colunaData = document.createElement("td");
        colunaData.textContent = formatarData(gasto.data);

        const colunaValor = document.createElement("td");
        colunaValor.textContent = formatarMoeda(gasto.valor);

        const colunaAcoes = document.createElement("td");

        const botaoEditar = document.createElement("button");
        botaoEditar.textContent = "Editar";
        botaoEditar.className = "botao-editar";

        botaoEditar.addEventListener("click", function() {
            editarGasto(gasto.id);
        });

        const botaoExcluir = document.createElement("button");
        botaoExcluir.textContent = "Excluir";
        botaoExcluir.className = "botao-excluir";

        botaoExcluir.addEventListener("click", function() {
            excluirGasto(gasto.id);
        });

        colunaAcoes.append(botaoEditar, botaoExcluir);

        linha.append(
            colunaDescricao,
            colunaCategoria,
            colunaData,
            colunaValor,
            colunaAcoes
        );

        listaGastos.appendChild(linha);
    });
}

// 6. ATUALIZAR OS INDICADORES

function atualizarIndicadores() {

    const despesas = obterDespesasFiltradas();

    const total = despesas.reduce((soma, gasto) => {
        return soma + gasto.valor;
    }, 0);

    const maior = despesas.length > 0
        ? Math.max(...despesas.map(gasto => gasto.valor))
        : 0;

    totalGastos.textContent = formatarMoeda(total);
    quantidadeGastos.textContent = despesas.length;
    maiorGasto.textContent = formatarMoeda(maior);
}

// 7. MOSTRAR O RESUMO POR CATEGORIA

function mostrarResumoCategorias() {

    const despesas = obterDespesasFiltradas();

    resumoCategorias.replaceChildren();

    if (despesas.length === 0) {

        const mensagem = document.createElement("p");
        mensagem.textContent = "Nenhuma despesa para apresentar.";
        resumoCategorias.appendChild(mensagem);

        return;
    }

    const totais = {};

    despesas.forEach(gasto => {

        if (!totais[gasto.categoria]) {
            totais[gasto.categoria] = 0;
        }

        totais[gasto.categoria] += gasto.valor;
    });

    const totalGeral = despesas.reduce((soma, gasto) => {
        return soma + gasto.valor;
    }, 0);

    Object.entries(totais)
        .sort((a, b) => b[1] - a[1])
        .forEach(([categoria, valor]) => {

            const porcentagem = totalGeral > 0
                ? (valor / totalGeral) * 100
                : 0;

            const item = document.createElement("div");
            item.className = "item-categoria";

            const informacao = document.createElement("div");
            informacao.className = "informacao-categoria";

            const nome = document.createElement("strong");
            nome.textContent = categoria;

            const valorTexto = document.createElement("span");
            valorTexto.textContent =
                `${formatarMoeda(valor)} (${porcentagem.toFixed(1)}%)`;

            informacao.append(nome, valorTexto);

            const barraFundo = document.createElement("div");
            barraFundo.className = "barra-fundo";

            const barraPreenchida = document.createElement("div");
            barraPreenchida.className = "barra-preenchida";
            barraPreenchida.style.width = `${porcentagem}%`;

            barraFundo.appendChild(barraPreenchida);

            item.append(informacao, barraFundo);

            resumoCategorias.appendChild(item);
        });
}

// 8. EDITAR UMA DESPESA

function editarGasto(id) {

    const gasto = gastos.find(item => item.id === id);

    if (!gasto) return;

    campoId.value = gasto.id;
    campoDescricao.value = gasto.descricao;
    campoValor.value = gasto.valor;
    campoCategoria.value = gasto.categoria;
    campoData.value = gasto.data;

    tituloFormulario.textContent = "Editar despesa";
    botaoSalvar.textContent = "Salvar alterações";
    botaoCancelar.hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// 9. CANCELAR A EDIÇÃO

function cancelarEdicao() {

    formulario.reset();

    campoId.value = "";

    tituloFormulario.textContent = "Cadastrar despesa";
    botaoSalvar.textContent = "Adicionar despesa";
    botaoCancelar.hidden = true;
}

botaoCancelar.addEventListener("click", cancelarEdicao);

// 10. EXCLUIR UMA DESPESA

function excluirGasto(id) {

    const confirmar = confirm("Deseja realmente excluir esta despesa?");

    if (!confirmar) return;

    gastos = gastos.filter(gasto => gasto.id !== id);

    salvarDados();

    if (campoId.value === id) {
        cancelarEdicao();
    }

    atualizarAplicacao();
}

// 11. ATUALIZAR A LISTA DE ANOS

function atualizarAnos() {

    const anoSelecionado = filtroAno.value;

    const anos = new Set([
        new Date().getFullYear(),
        ...gastos.map(gasto => Number(gasto.data.split("-")[0]))
    ]);

    filtroAno.replaceChildren();

    const opcaoTodos = document.createElement("option");
    opcaoTodos.value = "todos";
    opcaoTodos.textContent = "Todos os anos";

    filtroAno.appendChild(opcaoTodos);

    [...anos].sort((a, b) => b - a).forEach(ano => {

        const opcao = document.createElement("option");

        opcao.value = String(ano);
        opcao.textContent = ano;

        filtroAno.appendChild(opcao);
    });

    if (anos.has(Number(anoSelecionado))) {
        filtroAno.value = anoSelecionado;
    } else {
        filtroAno.value = "todos";
    }
}

// 12. ATUALIZAR TODA A APLICAÇÃO

function atualizarAplicacao() {

    atualizarAnos();
    mostrarGastos();
    atualizarIndicadores();
    mostrarResumoCategorias();
}

// 13. EVENTOS DOS FILTROS

filtroMes.addEventListener("change", atualizarAplicacao);
filtroAno.addEventListener("change", atualizarAplicacao);
filtroCategoria.addEventListener("change", atualizarAplicacao);

// 14. INICIALIZAÇÃO

const hoje = new Date();

campoData.value = [
    hoje.getFullYear(),
    String(hoje.getMonth() + 1).padStart(2, "0"),
    String(hoje.getDate()).padStart(2, "0")
].join("-");

atualizarAplicacao();

// 15. REGISTRO DO SERVICE WORKER

if ("serviceWorker" in navigator) {

    window.addEventListener("load", function() {

        navigator.serviceWorker.register("./service-worker.js")
            .then(function() {
                console.log("Service Worker registrado com sucesso!");
            })
            .catch(function(erro) {
                console.error("Erro ao registrar Service Worker:", erro);
            });

    });
}
