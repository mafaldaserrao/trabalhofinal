
// ======================================================
// user.js
// Responsável pela página "O meu perfil"
// ======================================================

// Elementos HTML da página
const profileUsername = document.getElementById("profileUsername");
const countryCount = document.getElementById("countryCount");
const profileMessage = document.getElementById("profileMessage");
const profileCountries = document.getElementById("profileCountries");
const profileCountryDetails = document.getElementById("profileCountryDetails");
const profileDetailsContent = document.getElementById("profileDetailsContent");
const closeProfileDetails = document.getElementById("closeProfileDetails");


// ======================================================
// Carregar os dados do perfil
// ======================================================

async function carregarPerfil() {

    // Verificar se existe um utilizador com sessão iniciada
    const utilizador = obterUtilizadorAtual();

    // Se não existir sessão, apresentar uma mensagem
    if (!utilizador) {

        profileUsername.textContent = "Não estás autenticado.";
        countryCount.textContent = "0";

        profileMessage.textContent =
            "Tens de iniciar sessão para consultar o teu perfil.";

        profileCountries.innerHTML = `
            <a href="index.html" class="text-blue-600 underline">
                Voltar ao início para iniciar sessão
            </a>
        `;

        return;
    }

    try {

        // Mostrar o nome do utilizador
        profileUsername.textContent = utilizador.username;

        profileMessage.textContent = "A carregar os teus países...";

        // Obter os países guardados pelo utilizador no MockAPI
        const paises = await obterPaisesUtilizador(utilizador.id);

        // Mostrar a quantidade de países adicionados
        countryCount.textContent = paises.length;

        // Limpar a lista antes de apresentar os países
        profileCountries.innerHTML = "";

        // Verificar se existem países guardados
        if (paises.length === 0) {

            profileMessage.textContent =
                "Ainda não adicionaste nenhum país à tua lista.";

            return;
        }

        profileMessage.textContent =
            "Estes são os países que tens na tua lista de visitas:";

        // Percorrer todos os países guardados
        for (const registo of paises) {

            try {

                // Obter os dados completos do país através da REST Countries
                const pais = await procurarPais(registo.countryName);

                // Criar o cartão do país
                mostrarPaisPerfil(pais);

            } catch (erro) {

                console.error(
                    "Erro ao carregar o país:",
                    registo.countryName,
                    erro
                );
            }
        }

    } catch (erro) {

        console.error("Erro ao carregar o perfil:", erro);

        profileMessage.textContent =
            "Ocorreu um erro ao carregar os dados do perfil.";
    }
}


// ======================================================
// Mostrar um país na lista do perfil
// ======================================================

function mostrarPaisPerfil(pais) {

    const cartao = document.createElement("div");

    cartao.className =
        "bg-white rounded-xl shadow-lg p-6 text-center";

    cartao.innerHTML = `
        <img
            src="${pais.flags.png}"
            alt="Bandeira de ${pais.name.common}"
            class="w-32 h-20 object-cover mx-auto mb-4"
        >

        <h3 class="text-xl font-bold mb-4">
            ${pais.name.common}
        </h3>

        <button
            class="detailsButton bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
            Ver detalhes
        </button>
    `;

    // Botão para consultar os detalhes do país
    const detailsButton = cartao.querySelector(".detailsButton");

    detailsButton.addEventListener("click", function () {
        mostrarDetalhesPerfil(pais);
    });

    profileCountries.appendChild(cartao);
}


// ======================================================
// Mostrar os detalhes de um país
// ======================================================

function mostrarDetalhesPerfil(pais) {

    const capital = pais.capital?.join(", ") || "Não disponível";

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

    profileDetailsContent.innerHTML = `
        <img
            src="${pais.flags.png}"
            alt="Bandeira de ${pais.name.common}"
            class="w-40 h-28 object-cover mx-auto mb-4"
        >

        <h3 class="text-2xl font-bold mb-4">
            ${pais.name.common}
        </h3>

        <p><strong>Capital:</strong> ${capital}</p>
        <p><strong>Região:</strong> ${pais.region || "Não disponível"}</p>
        <p><strong>População:</strong> ${pais.population.toLocaleString("pt-PT")}</p>
        <p><strong>Idiomas:</strong> ${idiomas}</p>
        <p><strong>Moeda:</strong> ${moedas}</p>
    `;

    // Mostrar a secção dos detalhes
    profileCountryDetails.classList.remove("hidden");

    profileCountryDetails.scrollIntoView({
        behavior: "smooth"
    });
}


// ======================================================
// Fechar os detalhes do país
// ======================================================

closeProfileDetails.addEventListener("click", function () {

    profileCountryDetails.classList.add("hidden");

});


// ======================================================
// Iniciar a página
// ======================================================

carregarPerfil()