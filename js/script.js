console.log("script carregado");

/* =========================
   TOAST
========================= */

function toast(msg) {
    const t = document.createElement("div");
    t.className = "toast";
    t.textContent = msg;

    document.body.appendChild(t);

    setTimeout(() => t.classList.add("show"), 50);

    setTimeout(() => {
        t.classList.remove("show");
        setTimeout(() => t.remove(), 300);
    }, 2000);
}

/* =========================
   LOGIN
========================= */

const usuarioCorreto = "admin";
const senhaCorreta = localStorage.getItem("senha") || "admin123";

const formulario = document.getElementById("loginForm");

if (formulario) {
    formulario.addEventListener("submit", (e) => {
        e.preventDefault();

        const usuario = document.getElementById("usuario").value;
        const senha = document.getElementById("senha").value;

        if (usuario === usuarioCorreto && senha === senhaCorreta) {
            sessionStorage.setItem("logado", "true");
            sessionStorage.setItem("usuario", usuario);

            toast("Login realizado!");
            setTimeout(() => window.location.href = "home.html", 800);
        } else {
            toast("Usuário ou senha incorretos!");
        }
    });
}

/* =========================
   FAVORITOS
========================= */

function adicionarFavorito(livro) {
    let fav = JSON.parse(localStorage.getItem("favoritos")) || [];

    if (!fav.includes(livro)) {
        fav.push(livro);
        localStorage.setItem("favoritos", JSON.stringify(fav));
        toast("Adicionado aos favoritos!");
    } else {
        toast("Já está nos favoritos!");
    }

    carregarPerfil();
}

function removerFavorito(livro) {
    let fav = JSON.parse(localStorage.getItem("favoritos")) || [];

    fav = fav.filter(item => item !== livro);

    localStorage.setItem("favoritos", JSON.stringify(fav));

    toast("Removido dos favoritos!");

    carregarPerfil();
}

/* =========================
   PERFIL
========================= */

function salvarPerfil() {

    const nome = document.getElementById("novoNome")?.value;

    if (nome && nome.trim() !== "") {
        sessionStorage.setItem("usuario", nome);
    }

    const foto = document.getElementById("fotoPerfil")?.files[0];
    const capa = document.getElementById("imagemCapa")?.files[0];

    let total = 0;
    let concluidas = 0;

    function finalizar() {
        concluidas++;
        if (concluidas === total) {
            toast("Perfil salvo com sucesso!");
            setTimeout(() => {
                window.location.href = "perfil.html";
            }, 500);
        }
    }

    if (foto) {
        total++;
        const reader = new FileReader();
        reader.onload = (e) => {
            localStorage.setItem("fotoPerfil", e.target.result);
            finalizar();
        };
        reader.readAsDataURL(foto);
    }

    if (capa) {
        total++;
        const reader2 = new FileReader();
        reader2.onload = (e) => {
            localStorage.setItem("imagemCapa", e.target.result);
            finalizar();
        };
        reader2.readAsDataURL(capa);
    }

    if (total === 0) {
        toast("Perfil salvo com sucesso!");
        setTimeout(() => {
            window.location.href = "perfil.html";
        }, 500);
    }
}

function carregarPerfil() {

    const user = sessionStorage.getItem("usuario");

    const nome = document.getElementById("nomeUsuario");
    if (nome) nome.textContent = user || "Usuário";

    const foto = document.getElementById("fotoUsuario");
    const fotoSalva = localStorage.getItem("fotoPerfil");
    if (foto && fotoSalva) foto.src = fotoSalva;

    const capa = document.getElementById("capaPerfil");
    const capaSalva = localStorage.getItem("imagemCapa");
    if (capa && capaSalva) capa.src = capaSalva;

    const lista = document.getElementById("listaFavoritos");
    if (!lista) return;

    lista.innerHTML = "";

    const fav = JSON.parse(localStorage.getItem("favoritos")) || [];

    fav.forEach(livro => {
        const li = document.createElement("li");

        li.innerHTML = `
            ${livro}
            <button onclick="removerFavorito('${livro}')">❌</button>
        `;

        lista.appendChild(li);
    });
}

/* =========================
   DARK MODE
========================= */

function modoEscuro() {
    document.body.classList.toggle("dark");

    localStorage.setItem(
        "tema",
        document.body.classList.contains("dark") ? "dark" : "light"
    );
}

function aplicarTema() {
    if (localStorage.getItem("tema") === "dark") {
        document.body.classList.add("dark");
    }
}

window.addEventListener("load", () => {
    aplicarTema();
    carregarPerfil();
    carregarAvaliacoes();
});

function enviarAvaliacaoLivro() {
    const nota = document.getElementById("nota")?.value;
    const comentario = document.getElementById("comentario")?.value;
    const livro = localStorage.getItem("livroSelecionado");

    if (!livro || !comentario || comentario.trim() === "") {
        toast("Escreva um comentário!");
        return;
    }

    const chave = "avaliacoes_" + livro;

    const dados = JSON.parse(localStorage.getItem(chave)) || [];

    dados.push({
        nota: Number(nota),
        comentario
    });

    localStorage.setItem(chave, JSON.stringify(dados));

    document.getElementById("comentario").value = "";

    toast("Comentário enviado!");

    carregarAvaliacoes();
}

function carregarAvaliacoes() {
    const lista = document.getElementById("listaAvaliacoes");
    if (!lista) return;

    lista.innerHTML = "";

    const livro = localStorage.getItem("livroSelecionado");
    if (!livro) return;

    const chave = "avaliacoes_" + livro;

    const dados = JSON.parse(localStorage.getItem(chave)) || [];

    dados.forEach(av => {
        const div = document.createElement("div");
        div.className = "comentario";

        div.innerHTML = `
            <p>${"⭐".repeat(av.nota)}</p>
            <p>${av.comentario}</p>
        `;

        lista.appendChild(div);
    });
}

window.addEventListener("load", carregarAvaliacoes);

/* =========================
   BUSCA DE LIVROS
========================= */

const livros = [
    { titulo: "Dom Casmurro", link: "livro.html" },
    { titulo: "O Cortiço", link: "livro2.html" },
    { titulo: "Memórias Póstumas de Brás Cubas", link: "livro1.html" },
    { titulo: "Iracema", link: null },
    { titulo: "Capitães da Areia", link: null },
    { titulo: "Vidas Secas", link: null },
    { titulo: "A Moreninha", link: null },
    { titulo: "Senhora", link: null },
    { titulo: "Lucíola", link: null },
    { titulo: "O Guarani", link: null }
];

function buscarLivro() {
    const input = document.getElementById("campoBusca");
    const resultado = document.getElementById("resultadoBusca");

    if (!input || !resultado) return;

    const texto = input.value.toLowerCase();

    resultado.innerHTML = "";

    const filtrados = livros.filter(livro =>
        livro.titulo.toLowerCase().includes(texto)
    );

    if (filtrados.length === 0) {
        resultado.innerHTML = "<p>Nenhum livro encontrado</p>";
        return;
    }

    filtrados.forEach(livro => {
        const div = document.createElement("div");
        div.className = "livro-card";

        div.innerHTML = `
            <h3>${livro.titulo}</h3>
            <button onclick="${
                livro.link
                    ? `window.location.href='${livro.link}'`
                    : `alert('Página ainda não criada')`
            }">
                Abrir
            </button>
        `;

        resultado.appendChild(div);
    });
}