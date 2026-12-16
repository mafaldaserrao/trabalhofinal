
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

    const utilizador = obterUtilizadorAtual();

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

        profileUsername.textContent = utilizador.username;
        profileMessage.textContent = "A carregar os teus países...";

        const paises = await obterPaisesUtilizador(utilizador.id);

        countryCount.textContent = paises.length;
        profileCountries.innerHTML = "";

        if (paises.length === 0) {

            profileMessage.textContent =
                "Ainda não adicionaste nenhum país à tua lista.";

            return;
        }

        for (const registo of paises) {

            try {

                const pais = await procurarPais(registo.countryName);

                mostrarPaisPerfil(pais, registo);

            } catch (erro) {

                console.error(
                    "Erro ao carregar o país:",
                    registo.countryName,
                    erro
                );

            }
        }

        profileMessage.textContent =
            "Estes são os países que tens na tua lista.";

    } catch (erro) {

        console.error("Erro ao carregar o perfil:", erro);

        profileMessage.textContent =
            "Ocorreu um erro ao carregar os dados do perfil.";
    }
}



// ======================================================
// Mostrar um país na lista do perfil
// ======================================================


function mostrarPaisPerfil(pais, registo) {

    const cartao = document.createElement("div");

    cartao.className =
        "bg-white rounded-xl shadow-lg p-6 text-center";

    const estado = registo.status === "visitado"
        ? "Visitado"
        : "Quero visitar";

    let informacaoReview = "";

    if (registo.status === "visitado") {

        if (registo.review && registo.review.trim() !== "") {

            const estrelas = "★".repeat(Number(registo.rating)) +
                             "☆".repeat(5 - Number(registo.rating));

            informacaoReview = `
                <div class="bg-blue-50 rounded-lg p-4 mt-4 text-left">

                    <h4 class="font-bold text-blue-900 mb-2">
                        A minha review
                    </h4>

                    <p class="text-yellow-500 text-xl mb-2">
                        ${estrelas}
                    </p>

                    <p class="text-gray-700 mb-3">
                        ${registo.review}
                    </p>

                    <button class="editReviewButton bg-blue-600 text-white px-4 py-2 rounded-lg w-full">
                        Editar review
                    </button>

                </div>
            `;

        } else {

            informacaoReview = `
                <p class="text-gray-500 text-sm mt-4">
                    Ainda não publicaste uma review deste país.
                </p>
            `;
        }
    }

    cartao.innerHTML = `
        <img
            src="${pais.flags.png}"
            alt="Bandeira de ${pais.name.common}"
            class="w-32 h-20 object-cover mx-auto mb-4"
        >

        <h3 class="text-xl font-bold text-blue-900 mb-3">
            ${pais.name.common}
        </h3>

        <p class="font-semibold mb-3 ${
            registo.status === "visitado"
                ? "text-green-600"
                : "text-blue-600"
        }">
            ${estado}
        </p>

        ${informacaoReview}
    `;

    const editButton = cartao.querySelector(".editReviewButton");

    if (editButton) {
        editButton.addEventListener("click", function() {
            editarReviewPerfil(registo, cartao);
        });
    }

    profileCountries.appendChild(cartao);
}



async function editarReviewPerfil(registo, cartao) {

    // Evitar abrir vários formulários ao mesmo tempo
    if (cartao.querySelector(".editReviewForm")) {
        return;
    }

    const formulario = document.createElement("form");

    formulario.className =
        "editReviewForm bg-gray-100 rounded-lg p-4 mt-4 text-left";

    formulario.innerHTML = `
        <h4 class="font-bold text-blue-900 mb-3">
            Editar a minha review
        </h4>

        <label class="block font-semibold mb-2">
            Classificação:
        </label>

        <select class="ratingInput border rounded-lg p-2 w-full mb-3">
            <option value="5">5 estrelas</option>
            <option value="4">4 estrelas</option>
            <option value="3">3 estrelas</option>
            <option value="2">2 estrelas</option>
            <option value="1">1 estrela</option>
        </select>

        <label class="block font-semibold mb-2">
            A tua opinião:
        </label>

        <textarea
            class="reviewInput border rounded-lg p-2 w-full mb-3"
            rows="4"
            required
        ></textarea>

        <button type="submit"
            class="bg-green-600 text-white px-4 py-2 rounded-lg w-full mb-2">
            Guardar alterações
        </button>

        <button type="button"
            class="cancelEditButton bg-gray-500 text-white px-4 py-2 rounded-lg w-full">
            Cancelar
        </button>

        <p class="editMessage text-sm mt-2"></p>
    `;

    // Preencher o formulário com os dados atuais
    formulario.querySelector(".ratingInput").value =
        registo.rating || 5;

    formulario.querySelector(".reviewInput").value =
        registo.review || "";

    cartao.appendChild(formulario);

    // Cancelar a edição
    formulario.querySelector(".cancelEditButton")
        .addEventListener("click", function() {
            formulario.remove();
        });

    // Guardar as alterações
    formulario.addEventListener("submit", async function(event) {

        event.preventDefault();

        const rating = Number(
            formulario.querySelector(".ratingInput").value
        );

        const review = formulario.querySelector(".reviewInput")
            .value.trim();

        const mensagem = formulario.querySelector(".editMessage");

        if (review === "") {
            mensagem.textContent =
                "Escreve a tua opinião antes de guardar.";

            mensagem.className =
                "editMessage text-sm mt-2 text-red-600";

            return;
        }

        try {

            mensagem.textContent = "A guardar alterações...";

            await atualizarPais(registo.id, {
                userId: registo.userId,
                countryName: registo.countryName,
                countryCode: registo.countryCode,
                status: "visitado",
                rating: rating,
                review: review
            });

            alert("Review atualizada com sucesso!");

            // Atualizar o perfil
            await carregarPerfil();

        } catch (erro) {

            console.error("Erro ao atualizar a review:", erro);

            mensagem.textContent =
                "Não foi possível guardar as alterações.";

            mensagem.className =
                "editMessage text-sm mt-2 text-red-600";
        }
    });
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
// Abrir e fechar a janela da palavra-passe
// ======================================================

const openPasswordModal =
    document.getElementById("openPasswordModal");

const passwordModal =
    document.getElementById("passwordModal");

const closePasswordModal =
    document.getElementById("closePasswordModal");

// Abrir a janela
openPasswordModal.addEventListener("click", function() {

    passwordModal.classList.remove("hidden");

});

// Fechar a janela
closePasswordModal.addEventListener("click", function() {

    passwordModal.classList.add("hidden");

    passwordForm.reset();

    passwordMessage.textContent = "";

});




// ======================================================
// Alterar a palavra-passe do utilizador
// ======================================================

const passwordForm = document.getElementById("passwordForm");

passwordForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const utilizador = obterUtilizadorAtual();

    const passwordAtual =
        document.getElementById("currentPassword").value;

    const novaPassword =
        document.getElementById("newPassword").value;

    const confirmarPassword =
        document.getElementById("confirmPassword").value;

    const mensagem =
        document.getElementById("passwordMessage");

    try {

        // Obter os utilizadores do MockAPI
        const utilizadores = await obterUtilizadores();

        // Procurar a conta atual
        const conta = utilizadores.find(
            user => String(user.id) === String(utilizador.id)
        );

        // Verificar a palavra-passe atual
        if (!conta || conta.password !== passwordAtual) {

            mensagem.textContent =
                "A palavra-passe atual está incorreta.";

            mensagem.className =
                "mt-4 text-sm text-red-600";

            return;
        }

        // Verificar se a nova palavra-passe não está vazia
        if (novaPassword.trim() === "") {

            mensagem.textContent =
                "A nova palavra-passe não pode estar vazia.";

            mensagem.className =
                "mt-4 text-sm text-red-600";

            return;
        }

        // Confirmar se as novas palavras-passe coincidem
        if (novaPassword !== confirmarPassword) {

            mensagem.textContent =
                "As novas palavras-passe não coincidem.";

            mensagem.className =
                "mt-4 text-sm text-red-600";

            return;
        }

        // Atualizar a palavra-passe no MockAPI
        await atualizarUtilizador(conta.id, {
            username: conta.username,
            password: novaPassword
        });

        mensagem.textContent =
            "Palavra-passe alterada com sucesso!";

        mensagem.className =
            "mt-4 text-sm text-green-600";

        // Limpar os campos
        passwordForm.reset();

    } catch (erro) {

        console.error("Erro ao alterar a palavra-passe:", erro);

        mensagem.textContent =
            "Não foi possível alterar a palavra-passe.";

        mensagem.className =
            "mt-4 text-sm text-red-600";
    }

});



// ======================================================
// Iniciar a página
// ======================================================

carregarPerfil()