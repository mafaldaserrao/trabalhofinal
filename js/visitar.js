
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

                 // Obter os detalhes do país através da REST Countries
                 const pais = await procurarPais(registo.countryName);

                 mostrarPaisNaLista(pais, registo);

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

 function mostrarPaisNaLista(pais, registo) {

     const cartao = document.createElement("div");

     cartao.className =
         "bg-white rounded-xl shadow-lg p-6 text-center";

     cartao.innerHTML = `
         <img
             src="${pais.flags.png}"
             alt="Bandeira de ${pais.name.common}"
             class="w-40 mx-auto mb-4 rounded shadow"
         >

         <h3 class="text-xl font-bold text-blue-900 mb-4">
             ${pais.name.common}
         </h3>

         <button
             class="detailsButton bg-blue-900 text-white px-4 py-2 rounded-lg hover:bg-blue-800 w-full mb-3">
             Ver detalhes
         </button>

         <button
             class="removeButton bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 w-full">
             Remover
         </button>
     `;

     // Botão para consultar detalhes
     cartao.querySelector(".detailsButton").addEventListener(
         "click",
         function() {
             mostrarDetalhes(pais);
         }
     );

     // Botão para remover o país
     cartao.querySelector(".removeButton").addEventListener(
         "click",
         function() {
             removerPaisDaLista(registo.id);
         }
     );

     countriesContainer.appendChild(cartao);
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