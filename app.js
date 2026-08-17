/* ==========================================
   CONFIGURAÇÃO DA API TMDB
   ========================================== */
const API_KEY = 'a21e6ac2384152ca13e6379651f87066'; 
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_URL = 'https://image.tmdb.org/t/p/w500';

/* ==========================================
   1. BUSCAR E RENDERIZAR FILMES POPULARES
   ========================================== */
async function carregarFilmesPopulares() {
    const container = document.querySelector('.grid-filmes');
    if (!container) return; // Executa apenas se a grid existir na página

    try {
        const response = await fetch(`${BASE_URL}/movie/popular?api_key=${API_KEY}&language=pt-BR&page=1`);
        const data = await response.json();

        container.innerHTML = ''; // Limpa os cards estáticos/placeholders

        data.results.slice(0, 6).forEach(filme => {
            const card = document.createElement('article');
            card.classList.add('card-filme');

            // Escapa aspas para evitar erros no onclick
            const tituloEscapado = filme.title.replace(/'/g, "\\'").replace(/"/g, '&quot;');

            card.innerHTML = `
                <img src="${filme.poster_path ? IMG_URL + filme.poster_path : 'https://via.placeholder.com/200x300'}" 
                     alt="${filme.title}" 
                     style="cursor: pointer;" 
                     onclick="verDetalhes(${filme.id})">
                <h3 style="cursor: pointer;" onclick="verDetalhes(${filme.id})">${filme.title}</h3>
                <p>⭐ ${filme.vote_average ? filme.vote_average.toFixed(1) : 'N/A'} / 10</p>
                <button onclick="adicionarAMinhaLista(${filme.id}, '${tituloEscapado}', '${filme.poster_path}')">
                    + Minha Lista
                </button>
            `;
            container.appendChild(card);
        });
    } catch (error) {
        console.error('Erro ao carregar filmes da API:', error);
    }
}

/* ==========================================
   2. BUSCA DE FILMES EM TEMPO REAL
   ========================================== */
const formBusca = document.querySelector('header form');
if (formBusca) {
    formBusca.addEventListener('submit', async (e) => {
        e.preventDefault();
        const query = formBusca.querySelector('input[name="search"]').value;
        if (!query) return;

        const container = document.querySelector('.grid-filmes');
        if (!container) return;

        try {
            const response = await fetch(`${BASE_URL}/search/movie?api_key=${API_KEY}&language=pt-BR&query=${encodeURIComponent(query)}`);
            const data = await response.json();

            container.innerHTML = `<h2 style="grid-column: 1/-1;">Resultados para: "${query}"</h2>`;

            data.results.forEach(filme => {
                const card = document.createElement('article');
                card.classList.add('card-filme');
                const tituloEscapado = filme.title.replace(/'/g, "\\'").replace(/"/g, '&quot;');

                card.innerHTML = `
                    <img src="${filme.poster_path ? IMG_URL + filme.poster_path : 'https://via.placeholder.com/200x300'}" 
                         alt="${filme.title}" 
                         style="cursor: pointer;" 
                         onclick="verDetalhes(${filme.id})">
                    <h3 style="cursor: pointer;" onclick="verDetalhes(${filme.id})">${filme.title}</h3>
                    <p>⭐ ${filme.vote_average ? filme.vote_average.toFixed(1) : 'N/A'} / 10</p>
                    <button onclick="adicionarAMinhaLista(${filme.id}, '${tituloEscapado}', '${filme.poster_path}')">
                        + Minha Lista
                    </button>
                `;
                container.appendChild(card);
            });
        } catch (error) {
            console.error('Erro na busca:', error);
        }
    });
}

/* ==========================================
   3. GERENCIAMENTO DA "MINHA LISTA" (localStorage)
   ========================================== */
function obterMinhaLista() {
    return JSON.parse(localStorage.getItem('movieflix_minha_lista')) || [];
}

function adicionarAMinhaLista(id, titulo, poster) {
    let lista = obterMinhaLista();
    
    if (lista.some(filme => filme.id === id)) {
        alert(`${titulo} já está na sua lista!`);
        return;
    }

    lista.push({ id, titulo, poster });
    localStorage.setItem('movieflix_minha_lista', JSON.stringify(lista));
    alert(`${titulo} adicionado à Minha Lista com sucesso!`);
}

function removerDaMinhaLista(id) {
    let lista = obterMinhaLista();
    lista = lista.filter(filme => filme.id !== id);
    localStorage.setItem('movieflix_minha_lista', JSON.stringify(lista));
    carregarPaginaMinhaLista();
}

function carregarPaginaMinhaLista() {
    const container = document.getElementById('container-lista');
    if (!container) return;

    const lista = obterMinhaLista();

    if (lista.length === 0) {
        container.innerHTML = '<p style="color: var(--text-secondary);">Sua lista está vazia. Adicione filmes pelo catálogo!</p>';
        return;
    }

    container.innerHTML = '';
    lista.forEach(filme => {
        const card = document.createElement('article');
        card.classList.add('card-favorito');
        card.innerHTML = `
            <img src="${filme.poster ? IMG_URL + filme.poster : 'https://via.placeholder.com/200x300'}" 
                 alt="${filme.titulo}" 
                 style="cursor: pointer;" 
                 onclick="verDetalhes(${filme.id})">
            <h3 style="cursor: pointer;" onclick="verDetalhes(${filme.id})">${filme.titulo}</h3>
            <button class="btn-remover" onclick="removerDaMinhaLista(${filme.id})">✖ Remover da Lista</button>
        `;
        container.appendChild(card);
    });
}

/* ==========================================
   4. PÁGINA DE DETALHES E TRAILER
   ========================================== */
function verDetalhes(id) {
    window.location.href = `filme.html?id=${id}`;
}

async function carregarDetalhesDoFilme() {
    const container = document.getElementById('detalhes-container');
    if (!container) return; // Só roda se o container existir na página atual (filme.html)

    const urlParams = new URLSearchParams(window.location.search);
    const filmeId = urlParams.get('id');

    if (!filmeId) {
        container.innerHTML = '<p>Filme não encontrado!</p><a href="index.html">Voltar para o início</a>';
        return;
    }

    try {
        const resposta = await fetch(`${BASE_URL}/movie/${filmeId}?api_key=${API_KEY}&language=pt-BR&append_to_response=videos`);
        const filme = await resposta.json();

        // Procura trailer oficial no YouTube
        const trailer = filme.videos?.results.find(video => video.type === 'Trailer' && video.site === 'YouTube');
        const tituloEscapado = filme.title.replace(/'/g, "\\'").replace(/"/g, '&quot;');

        container.innerHTML = `
            <div style="display: flex; gap: 30px; justify-content: center; align-items: flex-start; text-align: left; flex-wrap: wrap; max-width: 900px; margin: 0 auto;">
                <img src="${filme.poster_path ? IMG_URL + filme.poster_path : 'https://via.placeholder.com/300x450'}" 
                     alt="${filme.title}" 
                     style="width: 100%; max-width: 300px; border-radius: 8px;">
                
                <div style="flex: 1; min-width: 280px;">
                    <h2 style="font-size: 2rem; margin-bottom: 10px;">${filme.title}</h2>
                    <p style="margin-bottom: 15px; color: #aaa;">
                        <strong>Gêneros:</strong> ${filme.genres ? filme.genres.map(g => g.name).join(', ') : 'N/A'} | 
                        <strong>Ano:</strong> ${filme.release_date ? filme.release_date.split('-')[0] : 'N/A'}
                    </p>
                    <p style="font-size: 1.2rem; font-weight: bold; margin-bottom: 15px;">⭐ ${filme.vote_average ? filme.vote_average.toFixed(1) : 'N/A'} / 10</p>
                    
                    <h3>Sinopse:</h3>
                    <p style="margin-bottom: 20px; line-height: 1.6;">${filme.overview || 'Sinopse não disponível em português.'}</p>

                    <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                        <button onclick="adicionarAMinhaLista(${filme.id}, '${tituloEscapado}', '${filme.poster_path}')">
                            + Minha Lista
                        </button>
                    </div>
                </div>
            </div>

            ${trailer ? `
                <div style="margin-top: 40px;">
                    <h3 style="margin-bottom: 20px; color: var(--accent-red, #e50914);">Trailer Oficial</h3>
                    <iframe width="100%" height="450" 
                            src="https://www.youtube.com/embed/${trailer.key}" 
                            title="Trailer" frameborder="0" allowfullscreen
                            style="max-width: 800px; border-radius: 8px;">
                    </iframe>
                </div>
            ` : '<p style="margin-top: 30px; color: #aaa;">Trailer não disponível no momento.</p>'}
        `;

    } catch (erro) {
        console.error('Erro ao carregar os detalhes do filme:', erro);
        container.innerHTML = '<p>Erro ao carregar as informações deste filme.</p><a href="index.html">Voltar para o início</a>';
    }
} 

/* ==========================================
   5. GERENCIAMENTO DO PERFIL DE USUÁRIO
   ========================================== */
function obterDadosUsuario() {
    const usuarioPadrao = {
        nome: "Dev Explorer",
        email: "dev@movieflix.com",
        plano: "Plano Premium (4K + HDR)",
        foto: "https://via.placeholder.com/150/e50914/ffffff?text=User"
    };

    return JSON.parse(localStorage.getItem('movieflix_usuario')) || usuarioPadrao;
}

function carregarPaginaPerfil() {
    const formPerfil = document.getElementById('form-perfil');
    if (!formPerfil) return; // Só executa se estiver na página perfil.html

    const usuario = obterDadosUsuario();

    document.getElementById('nome-usuario').value = usuario.nome;
    document.getElementById('email-usuario').value = usuario.email;
    document.getElementById('plano-usuario').value = usuario.plano;
    
    const imgFoto = document.getElementById('foto-perfil');
    if (imgFoto) imgFoto.src = usuario.foto;

    formPerfil.addEventListener('submit', (e) => {
        e.preventDefault();

        const novoUsuario = {
            nome: document.getElementById('nome-usuario').value,
            email: document.getElementById('email-usuario').value,
            plano: document.getElementById('plano-usuario').value,
            foto: usuario.foto
        };

        localStorage.setItem('movieflix_usuario', JSON.stringify(novoUsuario));
        alert('Perfil atualizado com sucesso!');
    });
}

/* ==========================================
   6. FILTRO DE CATEGORIAS / GÊNEROS
   ========================================== */
async function carregarFilmesPorCategoria(idGenero = 'todos') {
    const gridCategorias = document.getElementById('grid-categorias');
    if (!gridCategorias) return; // Só roda se estiver na página categorias.html

    gridCategorias.innerHTML = '<p>Carregando filmes...</p>';

    let url = `${BASE_URL}/movie/popular?api_key=${API_KEY}&language=pt-BR&page=1`;
    
    if (idGenero !== 'todos') {
        url = `${BASE_URL}/discover/movie?api_key=${API_KEY}&language=pt-BR&with_genres=${idGenero}&sort_by=popularity.desc`;
    }

    try {
        const resposta = await fetch(url);
        const dados = await resposta.json();

        if (!dados.results || dados.results.length === 0) {
            gridCategorias.innerHTML = '<p>Nenhum filme encontrado para esta categoria.</p>';
            return;
        }

        gridCategorias.innerHTML = dados.results.map(filme => {
            const tituloEscapado = filme.title.replace(/'/g, "\\'").replace(/"/g, '&quot;');
            return `
                <article class="card-filme">
                    <a href="filme.html?id=${filme.id}">
                        <img src="${filme.poster_path ? IMG_URL + filme.poster_path : 'https://via.placeholder.com/200x300?text=Sem+Capa'}" alt="${filme.title}">
                    </a>
                    <h3>${filme.title}</h3>
                    <p>⭐ ${filme.vote_average ? filme.vote_average.toFixed(1) : 'N/A'} / 10</p>
                    <button onclick="adicionarAMinhaLista(${filme.id}, '${tituloEscapado}', '${filme.poster_path}')">+ Minha Lista</button>
                </article>
            `;
        }).join('');

    } catch (erro) {
        console.error('Erro ao carregar categoria:', erro);
        gridCategorias.innerHTML = '<p>Erro ao carregar os filmes desta categoria.</p>';
    }
}

function inicializarBotoesCategoria() {
    const botoes = document.querySelectorAll('.btn-categoria');
    if (botoes.length === 0) return;

    botoes.forEach(botao => {
        botao.addEventListener('click', (e) => {
            botoes.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');

            const idGenero = e.target.getAttribute('data-genero');
            carregarFilmesPorCategoria(idGenero);
        });
    });

    carregarFilmesPorCategoria('todos');
}

/* ==========================================
   7. INICIALIZAÇÃO ÚNICA (DOM LOAD)
   ========================================== */
document.addEventListener('DOMContentLoaded', () => {
    carregarFilmesPopulares();
    carregarPaginaMinhaLista();
    carregarDetalhesDoFilme();
    carregarPaginaPerfil();
    inicializarBotoesCategoria();
});



/* ==========================================
   CARREGAR E SALVAR DADOS DO PERFIL
   ========================================== */
function carregarPaginaPerfil() {
    const formPerfil = document.getElementById('form-perfil');
    if (!formPerfil) return;

    const inputNome = document.getElementById('nome-usuario');
    const inputEmail = document.getElementById('email-usuario');
    const inputPlano = document.getElementById('plano-usuario');
    const inputAvatar = document.getElementById('url-avatar');
    const imgPerfil = document.getElementById('foto-perfil');

    // Carregar dados salvos no localStorage (ou usar padrão)
    const perfilSalvo = JSON.parse(localStorage.getItem('movieflix_perfil')) || {
        nome: 'Desenvolvedor',
        email: 'dev@movieflix.com',
        plano: 'Plano Premium (4K + HDR)',
        avatar: 'https://via.placeholder.com/150'
    };

    if (inputNome) inputNome.value = perfilSalvo.nome;
    if (inputEmail) inputEmail.value = perfilSalvo.email;
    if (inputPlano) inputPlano.value = perfilSalvo.plano;
    if (inputAvatar) inputAvatar.value = perfilSalvo.avatar || '';
    if (imgPerfil) imgPerfil.src = perfilSalvo.avatar || 'https://via.placeholder.com/150';

    // Evento para salvar alterações
    formPerfil.addEventListener('submit', (e) => {
        e.preventDefault();

        const novoPerfil = {
            nome: inputNome.value,
            email: inputEmail.value,
            plano: inputPlano.value,
            avatar: inputAvatar.value || 'https://via.placeholder.com/150'
        };

        localStorage.setItem('movieflix_perfil', JSON.stringify(novoPerfil));
        if (imgPerfil) imgPerfil.src = novoPerfil.avatar;

        alert('Perfil atualizado com sucesso!');
    });
}

/* ==========================================
   ALTERWÇÂO E DINAMISXMU DO INDE|X
   ========================================== */ 

   // Lógica para abrir e fechar o Modal de Informações
const btnMaisInfo = document.getElementById('btn-mais-info');
const modalFilme = document.getElementById('modal-filme');
const btnFecharModal = document.getElementById('fechar-modal');

// Abrir modal
if (btnMaisInfo && modalFilme) {
    btnMaisInfo.addEventListener('click', () => {
        modalFilme.classList.add('ativo');
    });
}

// Fechar modal no botão X
if (btnFecharModal && modalFilme) {
    btnFecharModal.addEventListener('click', () => {
        modalFilme.classList.remove('ativo');
    });
}

// Fechar modal clicando fora do card
window.addEventListener('click', (e) => {
    if (e.target === modalFilme) {
        modalFilme.classList.remove('ativo');
    }
});