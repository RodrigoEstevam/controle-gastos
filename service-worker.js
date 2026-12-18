
// Nome e versão do cache
const CACHE_NAME = "meu-controle-gastos-v1";

// Arquivos que serão armazenados
const ARQUIVOS = [
    "./",
    "./index.html",
    "./estilo.css",
    "./script.js",
    "./manifest.json"
];

// INSTALAÇÃO DO SERVICE WORKER

self.addEventListener("install", function(evento) {

    evento.waitUntil(

        caches.open(CACHE_NAME)
            .then(function(cache) {

                console.log("Armazenando arquivos no cache.");

                return cache.addAll(ARQUIVOS);

            })

    );

    self.skipWaiting();
});

// ATIVAÇÃO DO SERVICE WORKER

self.addEventListener("activate", function(evento) {

    evento.waitUntil(

        caches.keys().then(function(nomesCaches) {

            return Promise.all(

                nomesCaches.map(function(nome) {

                    if (nome !== CACHE_NAME) {
                        return caches.delete(nome);
                    }

                })

            );

        })

    );

    self.clients.claim();
});

// INTERCEPTAÇÃO DAS REQUISIÇÕES

self.addEventListener("fetch", function(evento) {

    // Não intercepta requisições que não sejam GET.
    if (evento.request.method !== "GET") {
        return;
    }

    evento.respondWith(

        caches.match(evento.request).then(function(respostaCache) {

            // Se encontrar no cache, utiliza o arquivo armazenado.
            if (respostaCache) {
                return respostaCache;
            }

            // Caso contrário, tenta buscar pela internet.
            return fetch(evento.request);

        })

    );

});
