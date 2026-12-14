
 // ==================================================
 // auth.js
 // Registo e autenticação dos utilizadores
 // ==================================================

 // ==================================================
 // 1. Registar um novo utilizador
 // ==================================================

 async function registarUtilizador(username, password) {

     // Obter os utilizadores já existentes
     const utilizadores = await obterUtilizadores();

     // Verificar se o nome já está registado
     const existente = utilizadores.find(
         user => user.username.toLowerCase() === username.toLowerCase()
     );

     if (existente) {
         throw new Error("Este nome de utilizador já está em utilização.");
     }

     // Criar o novo utilizador
     const novoUtilizador = {
         username: username,
         password: password
     };

     return await criarUtilizador(novoUtilizador);
 }

 // ==================================================
 // 2. Iniciar sessão
 // ==================================================

 async function iniciarSessao(username, password) {

     // Obter todos os utilizadores
     const utilizadores = await obterUtilizadores();

     // Procurar uma conta com os dados introduzidos
     const utilizador = utilizadores.find(
         user =>
             user.username.toLowerCase() === username.toLowerCase() &&
             user.password === password
     );

     // Verificar se a conta existe
     if (!utilizador) {
         throw new Error("Nome de utilizador ou palavra-passe incorretos.");
     }

     // Guardar os dados da sessão
     sessionStorage.setItem("userId", utilizador.id);
     sessionStorage.setItem("username", utilizador.username);

     return utilizador;
 }

 // ==================================================
 // 3. Obter o utilizador com sessão iniciada
 // ==================================================

 function obterUtilizadorAtual() {

     const userId = sessionStorage.getItem("userId");
     const username = sessionStorage.getItem("username");

     if (!userId || !username) {
         return null;
     }

     return {
         id: userId,
         username: username
     };
 }

 // ==================================================
 // 4. Terminar sessão
 // ==================================================

 function terminarSessao() {

     sessionStorage.removeItem("userId");
     sessionStorage.removeItem("username");

 }
