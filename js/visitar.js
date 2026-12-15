
 // ==================================================
 // visitar.js
 // Funcionalidades da página Países a visitar
 // ==================================================

 // Elementos HTML
 const countriesContainer = document.getElementById("countriesContainer");
 const visitMessage = document.getElementById("visitMessage");

 const countryDetails = document.getElementById("countryDetails");
 const detailsContent = document.getElementById("detailsContent");
 const closeDetails = document.getElementById("closeDetails");


 // ==================================================
 // 1. Carregar os países do utilizador
 // ==================================================

 async function carregarPaises() {

     const utilizador = obterUtilizadorAtual();

     // Verificar se existe sessão iniciada
     if (!utilizador) {

         visitMessage.textContent =
             "Tens de iniciar sessão para consultar os teus países.";

         countriesContainer.innerHTML = "";

         return;
     }

     try {

         visitMessage.textContent = "A carregar os teus países...";

         // Obter os países guardados no MockAPI
         const paises = await obterPaisesUtilizador(utilizador.id);

         countriesContainer.innerHTML = "";

         // Verificar se existem países guardados
         if (paises.length === 0) {

             visitMessage.textContent =
                 "Ainda não adicionaste nenhum país à tua lista.";

             return;
         }

         visitMessage.textContent =
             `Tens ${paises.length} país(es) na tua lista.`;

         // Mostrar cada país
         for (const registo of paises) {

             try {
                const pais = await procurarPais(registo.countryName);

                // Obter as reviews deste país
                const reviews = await obterReviewsPais(registo.countryCode);

                // Mostrar o país e as respetivas reviews
                mostrarPaisNaLista(pais, registo, reviews);

             } catch (erro) {

                 console.error(
                     "Erro ao carregar o país:",
                     registo.countryName,
                     erro
                 );

             }
         }

     } catch (erro) {

         visitMessage.textContent =
             "Ocorreu um erro ao carregar os teus países.";

         console.error(erro);
     }
 }


// ==================================================
// 2. Mostrar um país na lista
// ==================================================

function mostrarPaisNaLista(pais, registo, reviews = []) {

    const cartao = document.createElement("div");

    cartao.className =
        "bg-white rounded-xl shadow-lg p-6 text-center";

    const estado = registo.status || "a_visitar";

    const botaoEstado = estado === "visitado"
        ? `<p class="text-green-700 font-bold mb-3">
               País visitado!
           </p>`
        : `<button class="visitedButton bg-green-600 text-white px-4 py-2 rounded-lg w-full mb-3">
               Marcar como visitado
           </button>`;


    // Verificar se o utilizador já escreveu uma review
    const utilizador = obterUtilizadorAtual();

    const minhaReview = reviews.find(
        review => String(review.userId) === String(utilizador?.id)
    );

    // Criar o formulário apenas se o país estiver visitado
    const formularioReview = estado === "visitado"
        ? `
            <div class="reviewForm bg-blue-50 rounded-lg p-4 my-4">

                <h4 class="font-bold text-blue-900 mb-3">
                    ${minhaReview ? "Editar a minha review" : "Escrever uma review"}
                </h4>

                <label class="block mb-2 font-semibold">
                    Classificação:
                </label>

                <select class="ratingInput border rounded-lg p-2 w-full mb-3">
                    <option value="5" ${minhaReview?.rating === 5 ? "selected" : ""}>5 estrelas</option>
                    <option value="4" ${minhaReview?.rating === 4 ? "selected" : ""}>4 estrelas</option>
                    <option value="3" ${minhaReview?.rating === 3 ? "selected" : ""}>3 estrelas</option>
                    <option value="2" ${minhaReview?.rating === 2 ? "selected" : ""}>2 estrelas</option>
                    <option value="1" ${minhaReview?.rating === 1 ? "selected" : ""}>1 estrela</option>
                </select>

                <label class="block mb-2 font-semibold">
                    A tua opinião:
                </label>

                <textarea
                    class="reviewInput border rounded-lg p-2 w-full mb-3"
                    rows="4"
                    placeholder="Escreve aqui a tua experiência..."
                >${minhaReview ? minhaReview.review : ""}</textarea>

                <button class="saveReviewButton bg-green-600 text-white px-4 py-2 rounded-lg w-full">
                    ${minhaReview ? "Guardar alterações" : "Publicar review"}
                </button>

                <p class="reviewMessage mt-2 text-sm"></p>

            </div>
        `
        : "";


    // Criar a área das reviews
    let areaReviews = "";

    if (reviews.length > 0) {

        areaReviews = `
            <div class="reviewArea bg-gray-100 rounded-lg p-4 my-4">

                <h4 class="font-bold text-blue-900 mb-2">
                    Reviews dos utilizadores
                </h4>

                <div class="reviewContent"></div>

                <div class="flex justify-between items-center mt-4">

                    <button class="previousReview bg-blue-900 text-white px-3 py-1 rounded">
                        ❮
                    </button>

                    <span class="reviewPosition text-sm"></span>

                    <button class="nextReview bg-blue-900 text-white px-3 py-1 rounded">
                        ❯
                    </button>

                </div>

            </div>
        `;

    } else {

        areaReviews = `
            <p class="text-gray-500 text-sm my-4">
                Ainda não existem reviews para este país.
            </p>
        `;
    }

    cartao.innerHTML = `
        <img
            src="${pais.flags.png}"
            alt="Bandeira de ${pais.name.common}"
            class="w-40 mx-auto mb-4 rounded shadow"
        >

        <h3 class="text-xl font-bold text-blue-900 mb-4">
            ${pais.name.common}
        </h3>

        ${botaoEstado}

        
        ${areaReviews}

        ${formularioReview}

        <button class="detailsButton bg-blue-900 text-white px-4 py-2 rounded-lg w-full mb-3">
            Ver detalhes
        </button>

        <button class="removeButton bg-red-600 text-white px-4 py-2 rounded-lg w-full">
            Remover
        </button>
    `;

    // Marcar como visitado
    const visitedButton = cartao.querySelector(".visitedButton");

    if (visitedButton) {
        visitedButton.addEventListener("click", function() {
            marcarComoVisitado(registo);
        });
    }

    // Mostrar detalhes
    cartao.querySelector(".detailsButton").addEventListener(
        "click",
        function() {
            mostrarDetalhes(pais);
        }
    );

    // Remover país
    cartao.querySelector(".removeButton").addEventListener(
        "click",
        function() {
            removerPaisDaLista(registo.id);
        }
    );

    // Preparar o carrossel
    if (reviews.length > 0) {
        prepararCarrosselReviews(cartao, reviews);
    }

    // Botão para publicar ou editar uma review
    const saveReviewButton = cartao.querySelector(".saveReviewButton");

    if (saveReviewButton) {
        saveReviewButton.addEventListener("click", function() {
            guardarReview(registo, cartao, minhaReview);
        });
    }


    countriesContainer.appendChild(cartao);
}


// ==================================================
// 2.1. Preparar o carrossel de reviews
// ==================================================

function prepararCarrosselReviews(cartao, reviews) {

    let indiceAtual = 0;

    const conteudo = cartao.querySelector(".reviewContent");
    const posicao = cartao.querySelector(".reviewPosition");

    const anterior = cartao.querySelector(".previousReview");
    const seguinte = cartao.querySelector(".nextReview");

    function mostrarReview() {

        const review = reviews[indiceAtual];

        const estrelas = "★".repeat(review.rating) +
                         "☆".repeat(5 - review.rating);

        conteudo.innerHTML = `
            <p class="text-yellow-500 text-xl mb-2">
                ${estrelas}
            </p>

            <p class="font-semibold mb-2">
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
 // 3. Mostrar detalhes de um país
 // ==================================================

 function mostrarDetalhes(pais) {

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

     detailsContent.innerHTML = `

         <img
             src="${pais.flags.png}"
             alt="Bandeira de ${pais.name.common}"
             class="w-48 mx-auto mb-6 rounded shadow"
         >

         <h2 class="text-3xl font-bold text-blue-900 mb-6 text-center">
             ${pais.name.common}
         </h2>

         <div class="grid grid-cols-1 md:grid-cols-2 gap-4">

             <p><strong>Capital:</strong> ${capital}</p>

             <p><strong>Continente:</strong> ${pais.region}</p>

             <p><strong>População:</strong>
                 ${pais.population.toLocaleString("pt-PT")}
             </p>

             <p><strong>Idiomas:</strong> ${idiomas}</p>

             <p><strong>Moeda:</strong> ${moedas}</p>

         </div>
     `;

     countryDetails.classList.remove("hidden");

     countryDetails.scrollIntoView({
         behavior: "smooth"
     });
 }


 // ==================================================
// 3.1. Marcar um país como visitado
// ==================================================

async function marcarComoVisitado(registo) {

    const confirmar = confirm(
        "Queres marcar este país como visitado?"
    );

    if (!confirmar) {
        return;
    }

    try {

        await atualizarPais(registo.id, {
            userId: registo.userId,
            countryName: registo.countryName,
            countryCode: registo.countryCode,
            status: "visitado",
            rating: registo.rating || 0,
            review: registo.review || ""
        });

        visitMessage.textContent =
            "País marcado como visitado com sucesso!";

        visitMessage.className =
            "text-center mb-6 text-green-600";

        // Atualizar a lista
        await carregarPaises();

    } catch (erro) {

        visitMessage.textContent =
            "Não foi possível atualizar o estado do país.";

        console.error(erro);
    }
}



 // ==================================================
 // Guardar ou editar uma review
 // ==================================================

 async function guardarReview(registo, cartao, minhaReview) {

     const utilizador = obterUtilizadorAtual();

     if (!utilizador) {
         alert("Tens de iniciar sessão para escrever uma review.");
         return;
     }

     const rating = Number(
         cartao.querySelector(".ratingInput").value
     );

     const review = cartao.querySelector(".reviewInput").value.trim();

     const mensagem = cartao.querySelector(".reviewMessage");

     if (review === "") {
         mensagem.textContent = "Escreve a tua opinião antes de guardar.";
         mensagem.className = "reviewMessage mt-2 text-sm text-red-600";
         return;
     }

     try {

         mensagem.textContent = "A guardar review...";

         await atualizarPais(registo.id, {
             userId: registo.userId,
             countryName: registo.countryName,
             countryCode: registo.countryCode,
             status: "visitado",
             rating: rating,
             review: review
         });

         alert("Review guardada com sucesso!");

         // Atualizar os cartões e as reviews
         await carregarPaises();

     } catch (erro) {

         mensagem.textContent = "Não foi possível guardar a review.";

         mensagem.className = "reviewMessage mt-2 text-sm text-red-600";

         console.error(erro);
     }
 }



 // ==================================================
 // 4. Remover um país da lista
 // ==================================================

 async function removerPaisDaLista(id) {

     const confirmar = confirm(
         "Tens a certeza de que queres remover este país?"
     );

     if (!confirmar) {
         return;
     }

     try {

         // Remover o registo do MockAPI
         await removerPais(id);

         visitMessage.textContent =
             "País removido da tua lista com sucesso!";

         visitMessage.className =
             "text-center mb-6 text-green-600";

         // Atualizar a lista
         countryDetails.classList.add("hidden");

         await carregarPaises();

     } catch (erro) {

         visitMessage.textContent =
             "Não foi possível remover o país.";

         console.error(erro);
     }
 }


 // ==================================================
 // 5. Fechar os detalhes
 // ==================================================

 closeDetails.addEventListener("click", function() {

     countryDetails.classList.add("hidden");

 });


 // ==================================================
 // 6. Inicializar a página
 // ==================================================

 carregarPaises();