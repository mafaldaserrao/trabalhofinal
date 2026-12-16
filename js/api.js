
// ==================================================
// api.js
// Comunicação com a REST Countries e com o MockAPI
// ==================================================

// Endpoints do MockAPI
const API_USERS = "https://6b16d07b4dc1db2e1e17db5c.mockapi.io/country-explorer/user";

const API_COUNTRIES = "https://6b16d07b4dc1db2e1e17db5c.mockapi.io/country-explorer/CountriesToVisit";

// Endpoint da REST Countries
const API_REST_COUNTRIES = "https://api.restcountries.com/countries/v5";

// Chave da REST Countries
const REST_COUNTRIES_KEY = "rc_live_e9e8c50471224ec194d8af9875cd4f5f";

// ==================================================
// 0.1. Tradução dos nomes de português para inglês
// ==================================================

const nomesPaises = {
    "alemanha": "Germany",
    "japão": "Japan",
    "frança": "France",
    "espanha": "Spain",
    "itália": "Italy",
    "grécia": "Greece",
    "reino unido": "United Kingdom",
    "estados unidos": "United States",
    "países baixos": "Netherlands",
    "suíça": "Switzerland",
    "áustria": "Austria",
    "bélgica": "Belgium",
    "irlanda": "Ireland",
    "rússia": "Russia",
    "china": "China",
    "índia": "India",
    "brasil": "Brazil",
    "méxico": "Mexico",
    "canadá": "Canada",
    "austrália": "Australia",
    "coreia do sul": "South Korea",
    "nova zelândia": "New Zealand",
    "egito": "Egypt",
    "marrocos": "Morocco",
    "dinamarca": "Denmark",
    "portugal": "Portugal"
};


// ==================================================
// 1. Procurar um país na REST Countries
// ==================================================



async function procurarPais(nome) {

    // Limpar espaços e uniformizar o texto
    const pesquisa = nome.trim().toLowerCase();

    // Converter o nome português, caso exista na lista
    const nomeAPI = nomesPaises[pesquisa] || nome.trim();

    // Criar o endereço da API
    const url = `${API_REST_COUNTRIES}/name?q=${encodeURIComponent(nomeAPI)}`;

    // Fazer o pedido à REST Countries
    const resposta = await fetch(url, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${REST_COUNTRIES_KEY}`
        }
    });

    if (!resposta.ok) {
        throw new Error("Erro ao procurar país: " + resposta.status);
    }

    const resultado = await resposta.json();

    const paises = resultado.data.objects;

    if (!paises || paises.length === 0) {
        throw new Error("País não encontrado.");
    }

    // Escolher o país correspondente à pesquisa
    const pais = paises.find(
        p => p.names.common.toLowerCase() === nomeAPI.toLowerCase()
    ) || paises[0];

    // Adaptar os dados ao formato utilizado pelo index.js
    return {
        name: {
            common: pais.names.common
        },

        flags: {
            png: pais.flag.url_png
        },

        capital: pais.capitals
            ? pais.capitals.map(c => c.name)
            : [],

        region: pais.region || "Não disponível",

        population: pais.population || 0,

        languages: pais.languages || {},

        currencies: pais.currencies || {},

        cca3: pais.codes.alpha_3
    };
}


// ==================================================
// 2. Obter todos os utilizadores
// ==================================================

async function obterUtilizadores() {
    const resposta = await fetch(API_USERS);

    if (!resposta.ok) {
        throw new Error("Erro ao obter os utilizadores.");
    }

    return await resposta.json();
}

// ==================================================
// 3. Criar um utilizador
// ==================================================

async function criarUtilizador(utilizador) {
    const resposta = await fetch(API_USERS, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(utilizador)
    });

    if (!resposta.ok) {
        throw new Error("Erro ao criar o utilizador.");
    }

    return await resposta.json();
}



// Atualizar os dados de um utilizador
async function atualizarUtilizador(id, dadosAtualizados) {

    const resposta = await fetch(`${API_USERS}/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(dadosAtualizados)
    });

    if (!resposta.ok) {
        throw new Error("Erro ao atualizar o utilizador.");
    }

    return await resposta.json();
}


// ==================================================
// 4. Obter os países de um utilizador
// ==================================================

async function obterPaisesUtilizador(userId) {
    const resposta = await fetch(API_COUNTRIES);

    if (!resposta.ok) {
        throw new Error("Erro ao obter os países.");
    }

    const paises = await resposta.json();

    return paises.filter(pais => pais.userId === String(userId));
}


// ==================================================
// 4.1. Obter todos os países de todos os utilizadores
// ==================================================

async function obterTodosPaises() {
    const resposta = await fetch(API_COUNTRIES);

    if (!resposta.ok) {
        throw new Error("Erro ao obter todos os países.");
    }

    return await resposta.json();
}


// ==================================================
// 4.2. Obter as reviews de um determinado país
// ==================================================

async function obterReviewsPais(countryCode) {

    // Obter todos os países guardados
    const paises = await obterTodosPaises();

    // Obter todos os utilizadores
    const utilizadores = await obterUtilizadores();

    // Procurar apenas as reviews do país escolhido
    const reviews = paises.filter(registo =>
        registo.countryCode.toLowerCase() === countryCode.toLowerCase() &&
        registo.status === "visitado" &&
        registo.review &&
        registo.review.trim() !== "" &&
        Number(registo.rating) >= 1
    );

    // Associar o nome do autor a cada review
    return reviews.map(registo => {

        const autor = utilizadores.find(
            user => String(user.id) === String(registo.userId)
        );

        return {
            id: registo.id,
            userId: registo.userId,
            username: autor ? autor.username : "Utilizador desconhecido",
            rating: Number(registo.rating),
            review: registo.review
        };
    });
}

// ==================================================
// 5. Adicionar um país à lista
// ==================================================

async function adicionarPais(userId, pais) {
    const novoPais = {
        userId: String(userId),
        countryName: pais.name.common,
        countryCode: pais.cca3.toLowerCase(),

        // O país começa como "a visitar"
        status: "a_visitar",

        // Ainda não tem classificação nem review
        rating: 0,
        review: ""
    };

    const resposta = await fetch(API_COUNTRIES, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(novoPais)
    });

    if (!resposta.ok) {
        throw new Error("Erro ao adicionar o país.");
    }

    return await resposta.json();
}

// ==================================================
// 6. Atualizar um país
// ==================================================

async function atualizarPais(id, dadosAtualizados) {
    const resposta = await fetch(`${API_COUNTRIES}/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(dadosAtualizados)
    });

    if (!resposta.ok) {
        throw new Error("Erro ao atualizar o país.");
    }

    return await resposta.json();
}

// ==================================================
// 7. Remover um país da lista
// ==================================================

async function removerPais(id) {
    const resposta = await fetch(`${API_COUNTRIES}/${id}`, {
        method: "DELETE"
    });

    if (!resposta.ok) {
        throw new Error("Erro ao remover o país.");
    }

    return true;
}
