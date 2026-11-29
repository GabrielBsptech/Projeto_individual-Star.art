var formLogin = document.getElementById("formLogin");
var botaoLogin = formLogin.querySelector("button[type='submit']");
var loading = document.getElementById("loading");
var inputEmail = document.getElementById("email");
var inputSenha = document.getElementById("senha");  
var tentativas = 0;

// mostra (ou limpa, se a mensagem for vazia) a frase de erro
function mostrarErro(input, idErro, mensagem) {
  var erro = document.getElementById(idErro);
  erro.innerHTML = mensagem;
  erro.style.fontSize = mensagem ? "1.1em" : "";
  erro.style.color = mensagem ? "red" : "";
  erro.classList.toggle("mostrar", !!mensagem);
  if (input) input.classList.toggle("invalido", !!mensagem);
}

function limparErros() {
  mostrarErro(inputEmail, "erroEmail", "");
  mostrarErro(inputSenha, "erroSenha", "");
  mostrarErro(null, "erroGeral", "");
}

[[inputEmail, "erroEmail"], [inputSenha, "erroSenha"]].forEach(([input, idErro]) => {
  input.addEventListener("input", () => {
    mostrarErro(input, idErro, "");
    mostrarErro(null, "erroGeral", "");
  });
});

formLogin.addEventListener("submit", async (e) => {
  e.preventDefault();
  limparErros();

  var bloqueado = false;
  for (var i = 1; i <= tentativas; i++) {
    if (i >= 5) {
      bloqueado = true;
    }
  }

  if (bloqueado) {
    mostrarErro(null, "erroGeral", "Muitas tentativas. Tente novamente mais tarde.");
    return;
  }

  let email = inputEmail.value.trim();
  let senha = inputSenha.value;
  let valido = true;

  if (!email || !email.includes("@")) {
    mostrarErro(inputEmail, "erroEmail", email ? "Digite um email válido." : "Digite seu email.");
    valido = false;
  }

  if (!senha) {
    mostrarErro(inputSenha, "erroSenha", "Digite sua senha.");
    valido = false;
  }

  if (!valido) return;

  if (loading) loading.hidden = false;
  botaoLogin.disabled = true;

  var resposta = await fetch("/usuarios/autenticar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ emailServer: email, senhaServer: senha })
  });

  if (loading) loading.hidden = true;
  botaoLogin.disabled = false;

  if (resposta.status === 403) {
    tentativas++;
    mostrarErro(inputSenha, "erroSenha", "Email e/ou senha inválidos.");
    return;
  }

  if (!resposta.ok) {
    mostrarErro(null, "erroGeral", "Não foi possível entrar. Tente novamente.");
    return;
  }

  var dados = resposta.status === 204 ? {} : await resposta.json();

  sessionStorage.ID_USUARIO = dados.id;
  sessionStorage.NOME_USUARIO = dados.nome;
  sessionStorage.EMAIL_USUARIO = dados.email;

  window.location.href = "homepage.html";
});

//1. Usuário digita → erros antigos somem.
//2. Clica em entrar → valida email/senha no navegador.
//3. Se válido → envia ao servidor com loading.
//4. Servidor responde → mostra erro ou salva sessão e vai para a home.