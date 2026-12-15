
 // ==================================================
 // index.js
 // Funcionalidades da página inicial
 // ==================================================

 // Elementos HTML
 const countrySearch = document.getElementById("countrySearch");
 const searchButton = document.getElementById("searchButton");
 const searchError = document.getElementById("searchError");
 const countryInfo = document.getElementById("countryInfo");
 const addCountryButton = document.getElementById("addCountryButton");
 const addMessage = document.getElementById("addMessage");
 
 // Elementos da janela de autenticação
const authModal = document.getElementById("authModal");
const registerForm = document.getElementById("registerForm");
const registerUsername = document.getElementById("registerUsername");
const registerPassword = document.getElementById("registerPassword");
const registerMessage = document.getElementById("registerMessage");
const closeAuthModal = document.getElementById("closeAuthModal");
const loginForm = document.getElementById("loginForm");
const loginUsername = document.getElementById("loginUsername");
const loginPassword = document.getElementById("loginPassword");
const authTitle = document.getElementById("authTitle");
const openRegister = document.getElementById("openRegister");
const openLogin = document.getElementById("openLogin");
const showLogin = document.getElementById("showLogin");
const showRegister = document.getElementById("showRegister");

// Elementos do menu de autenticação
const authButtons = document.getElementById("authButtons");
const userSession = document.getElementById("userSession");
const welcomeUser = document.getElementById("welcomeUser");
const logoutButton = document.getElementById("logoutButton");

 // Guardar o país atualmente apresentado
 let paisAtual = null;

 // ==================================================
// Atualizar o menu conforme o estado da sessão
// ==================================================

function atualizarMenu() {

    const utilizador = obterUtilizadorAtual();

    if (utilizador) {

        // Esconder os botões de autenticação
        authButtons.classList.add("hidden");

        // Mostrar a informação do utilizador
        userSession.classList.remove("hidden");

        welcomeUser.textContent = `Olá, ${utilizador.username}!`;

    } else {

        // Mostrar os botões de autenticação
        authButtons.classList.remove("hidden");

        // Esconder a informação do utilizador
        userSession.classList.add("hidden");

    }
}


// ==================================================
// 1. Mostrar as informações de um país
// ==================================================

function mostrarPais(pais, reviews = []) {

    paisAtual = pais;

    addCountryButton.disabled = false;

    const capital = pais.capital
        ? pais.capital.join(", ")
        : "Não disponível";

    const idiomas = pais.languages
        ? Object.values(pais.languages)
            .map(idioma => idioma.name || idioma)
            .join(", ")
        : "Não disponível";

    const moedas = pais.currencies
        ? Object.values(pais.currencies)
            .map(moeda => moeda.name)
            .join(", ")
        : "Não disponível";

    countryInfo.innerHTML = `
        <img
            src="${pais.flags.png}"
            alt="Bandeira de ${pais.name.common}"
            class="w-48 mx-auto mb-6 rounded shadow"
        >

        <h2 class="text-3xl font-bold text-blue-900 mb-6">
            ${pais.name.common}
        </h2>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">

            <p><strong>Capital:</strong> ${capital}</p>
            <p><strong>Continente:</strong> ${pais.region}</p>
            <p><strong>População:</strong>
                ${pais.population.toLocaleString("pt-PT")}
            </p>
            <p><strong>Idiomas:</strong> ${idiomas}</p>
            <p><strong>Moeda:</strong> ${moedas}</p>

        </div>

        <div id="countryReviews" class="mt-8"></div>
    `;

    // Preparar a área das reviews
    prepararReviewsIndex(reviews);

    searchError.textContent = "";
    addMessage.textContent = "";
}




// ==================================================
// 1.1. Mostrar as reviews na página inicial
// ==================================================

function prepararReviewsIndex(reviews) {

    const area = document.getElementById("countryReviews");

    if (reviews.length === 0) {

        area.innerHTML = `
            <p class="text-gray-500 text-center mt-6">
                Ainda não existem reviews para este país.
            </p>
        `;

        return;
    }

    let indiceAtual = 0;

    area.innerHTML = `
        <div class="bg-gray-100 rounded-xl p-5">

            <h3 class="text-xl font-bold text-blue-900 mb-4">
                Reviews dos utilizadores
            </h3>

            <div id="indexReviewContent"></div>

            <div class="flex justify-between items-center mt-4">

                <button id="previousIndexReview"
                    class="bg-blue-900 text-white px-4 py-2 rounded-lg">
                    ❮
                </button>

                <span id="indexReviewPosition"></span>

                <button id="nextIndexReview"
                    class="bg-blue-900 text-white px-4 py-2 rounded-lg">
                    ❯
                </button>

            </div>

        </div>
    `;

    const conteudo = document.getElementById("indexReviewContent");
    const posicao = document.getElementById("indexReviewPosition");
    const anterior = document.getElementById("previousIndexReview");
    const seguinte = document.getElementById("nextIndexReview");

    function mostrarReview() {

        const review = reviews[indiceAtual];

        const estrelas =
            "★".repeat(review.rating) +
            "☆".repeat(5 - review.rating);

        conteudo.innerHTML = `
            <p class="text-yellow-500 text-2xl mb-2">
                ${estrelas}
            </p>

            <p class="font-bold mb-2">
                ${review.username}
            </p>

            <p class="text-gray-700">
                ${review.review}
            </p>
        `;

        posicao.textContent =
            `Review ${indiceAtual + 1} de ${reviews.length}`;

        anterior.disabled = indiceAtual === 0;
        seguinte.disabled = indiceAtual === reviews.length - 1;

        anterior.classList.toggle("opacity-40", anterior.disabled);
        seguinte.classList.toggle("opacity-40", seguinte.disabled);
    }

    anterior.addEventListener("click", function() {
        if (indiceAtual > 0) {
            indiceAtual--;
            mostrarReview();
        }
    });

    seguinte.addEventListener("click", function() {
        if (indiceAtual < reviews.length - 1) {
            indiceAtual++;
            mostrarReview();
        }
    });

    mostrarReview();
}



 // ==================================================
 // 2. Pesquisar um país
 // ==================================================

 async function pesquisarPais() {

     const nome = countrySearch.value.trim();

     if (nome === "") {
         searchError.textContent = "Escreve o nome de um país.";
         return;
     }

     try {

        searchError.textContent = "A pesquisar...";
        addCountryButton.disabled = true;

        const pais = await procurarPais(nome);

        // Obter as reviews do país
        const reviews = await obterReviewsPais(pais.cca3);

        // Mostrar o país e as respetivas reviews
        mostrarPais(pais, reviews);

     } catch (erro) {

         paisAtual = null;
         countryInfo.innerHTML = "";
         searchError.textContent = "Não foi possível encontrar esse país.";
         addCountryButton.disabled = true;

     }
 }


 // ==================================================
 // 3. Adicionar um país à lista
 // ==================================================

 async function adicionarPaisAtual() {

     // Verificar se existe um país selecionado
     if (!paisAtual) {
         return;
     }

     // Verificar se existe sessão iniciada
     const utilizador = obterUtilizadorAtual();

    if (!utilizador) {

    addMessage.textContent =
        "Tens de iniciar sessão para guardar países.";

    addMessage.className = "mt-3 text-red-600";

    abrirRegisto();

    return;
}

     try {

         // Obter os países já guardados pelo utilizador
         const paises = await obterPaisesUtilizador(utilizador.id);

         // Verificar se o país já existe na lista
         const jaExiste = paises.some(
             pais => pais.countryCode === paisAtual.cca3.toLowerCase()
         );

         if (jaExiste) {

             addMessage.textContent =
                 "Este país já está na tua lista!";

             addMessage.className = "mt-3 text-red-600";

             return;
         }

         // Adicionar o país ao MockAPI
         await adicionarPais(utilizador.id, paisAtual);

         addMessage.textContent =
             "País adicionado à tua lista com sucesso!";

         addMessage.className = "mt-3 text-green-600";

     } catch (erro) {

         addMessage.textContent =
             "Ocorreu um erro ao adicionar o país.";

         addMessage.className = "mt-3 text-red-600";

         console.error(erro);
     }
 }


// ==================================================
// Abrir os formulários de autenticação
// ==================================================

function abrirRegisto() {

    authModal.classList.remove("hidden");

    registerForm.classList.remove("hidden");
    loginForm.classList.add("hidden");

    authTitle.textContent = "Criar conta";

    registerMessage.textContent = "";
}


function abrirLogin() {

    authModal.classList.remove("hidden");

    loginForm.classList.remove("hidden");
    registerForm.classList.add("hidden");

    authTitle.textContent = "Iniciar sessão";

    registerMessage.textContent = "";
}


// Botões do menu
openRegister.addEventListener("click", abrirRegisto);

openLogin.addEventListener("click", abrirLogin);


// Alternar entre os formulários
showLogin.addEventListener("click", abrirLogin);

showRegister.addEventListener("click", abrirRegisto);


// Fechar a janela
closeAuthModal.addEventListener("click", function() {

    authModal.classList.add("hidden");

    registerMessage.textContent = "";

});



 // ==================================================
 // 4. Associar eventos aos botões
 // ==================================================

 searchButton.addEventListener("click", pesquisarPais);

 countrySearch.addEventListener("keydown", function(event) {

     if (event.key === "Enter") {
         pesquisarPais();
     }

 });

 addCountryButton.addEventListener("click", adicionarPaisAtual);


 // ==================================================
 // 5. Abrir e fechar a janela de autenticação
 // ==================================================

 closeAuthModal.addEventListener("click", function() {

     authModal.classList.add("hidden");

     registerMessage.textContent = "";

 });



 // ==================================================
 // 6. Registar um novo utilizador
 // ==================================================


// ==================================================
// Criar uma conta
// ==================================================

registerForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const username = registerUsername.value.trim();
    const password = registerPassword.value;

    try {

        registerMessage.textContent = "A criar conta...";
        registerMessage.className = "mt-4 text-center text-blue-700";

        // Registar o utilizador no MockAPI
        await registarUtilizador(username, password);

        // Iniciar sessão automaticamente
        await iniciarSessao(username, password);

        // Atualizar o menu
        atualizarMenu();

        registerMessage.textContent = "Conta criada com sucesso!";

        registerForm.reset();

        setTimeout(() => {

            authModal.classList.add("hidden");
            registerMessage.textContent = "";

            // Se havia um país selecionado, adicioná-lo
            adicionarPaisAtual();

        }, 1000);

    } catch (erro) {

        registerMessage.textContent = erro.message;
        registerMessage.className = "mt-4 text-center text-red-600";

    }

});


// ==================================================
// Iniciar sessão numa conta existente
// ==================================================

loginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const username = loginUsername.value.trim();
    const password = loginPassword.value;

    try {

        registerMessage.textContent = "A iniciar sessão...";
        registerMessage.className = "mt-4 text-center text-blue-700";

        // Verificar os dados no MockAPI
        await iniciarSessao(username, password);

        // Atualizar o menu
        atualizarMenu();

        registerMessage.textContent = "Sessão iniciada com sucesso!";

        loginForm.reset();

        setTimeout(() => {

            authModal.classList.add("hidden");
            registerMessage.textContent = "";

        }, 1000);

    } catch (erro) {

        registerMessage.textContent = erro.message;
        registerMessage.className = "mt-4 text-center text-red-600";

    }

});


 // ==================================================
 // 7. Terminar sessão
// ==================================================

logoutButton.addEventListener("click", function() {

    terminarSessao();

    atualizarMenu();

    addMessage.textContent = "Terminaste a sessão.";

    addMessage.className = "mt-3 text-blue-700";

});

 // ==================================================
 // 8. Carregar Portugal quando a página abre
 // ==================================================

 async function carregarPortugal() {

    try {

        const pais = await procurarPais("Portugal");

        const reviews = await obterReviewsPais(pais.cca3);

        mostrarPais(pais, reviews);

     } catch (erro) {

         countryInfo.textContent =
             "Não foi possível carregar a informação inicial.";

         console.error(erro);
     }
 }

 atualizarMenu();
 
 carregarPortugal();
