# Vamos conhecer a dor

Aplicacao web com foco em informacoes sobre doencas reumatologicas.  
O projeto usa frontend estatico (HTML/CSS/JS) e uma API local em Node.js com o framework boostrap.

## O que a aplicacao faz
- Exibe um carrossel com doencas e descricoes.
- Mostra cards de conteudo sobre tratamentos e especialistas.
- Consome uma API local para:
  - listar contatos dos medicos citados
  - listar resumo de outras doencas reumatologicas

## Estrutura do projeto
- `index.html`: estrutura da pagina e secoes de conteudo.
- `css/style.css`: estilos visuais e responsividade.
- `js/main.js`: logica do carrossel + consumo da API com `fetch`.
- `server.js`: servidor HTTP local + endpoints da API.
- `data/doctors.json`: base de medicos.
- `data/diseases.json`: base de doencas e resumos.

## Endpoints da API
- `GET /api/health`: status da API.
- `GET /api/doctors`: lista medicos.
- `GET /api/doctors?q=nome`: filtra medicos por nome.
- `GET /api/diseases`: lista doencas.
- `GET /api/diseases?q=nome`: filtra doencas por nome.

## Como executar
1. Abra o terminal na pasta do projeto.
2. Rode:
   ```bash
   node server.js
   ```
3. Acesse:
   `http://localhost:3000`

## Logica principal (mantida)
- O carrossel funciona com `prev/next`, indicadores e autoplay (pausa ao hover/foco).
- O frontend tenta buscar API primeiro no `origin` atual e depois em `http://localhost:3000`.
- Se a API estiver offline, a tela mostra mensagem de erro orientando como iniciar o servidor.

## Observacao
Alguns contatos de medicos estao com `Nao encontrado` e podem ser atualizados depois no arquivo `data/doctors.json`.
# site-vamos-conhecer-a-dor
