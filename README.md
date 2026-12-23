# Benevo

**Plataforma de doações para ONGs, com áreas para doador, beneficiário e equipe da ONG** · HTML · CSS · JavaScript · Java · Spring Boot · MongoDB

[![Site](https://img.shields.io/badge/site-online-FBBF24?style=flat-square)](https://benevo-demo.vercel.app/)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](https://developer.mozilla.org/docs/Web/JavaScript)
[![Java](https://img.shields.io/badge/Java-17-ED8B00?style=flat-square&logo=openjdk&logoColor=white)](https://openjdk.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com/)

> Projeto acadêmico desenvolvido em equipe, 2º lugar.
> Minha atuação: Front-end Lead e Scrum Master.
> Repositório original da equipe: [guifigueireedo/benevo-project](https://github.com/guifigueireedo/benevo-project)

## Resumo

O Benevo organiza a doação de roupas, calçados e brinquedos para ONGs. Quem doa registra o item, a ONG confere o estoque e quem precisa reserva e retira. Cada papel tem sua própria área, com navegação pensada para celular e computador.

## Links principais

- 🔗 Site: [benevo-demo.vercel.app](https://benevo-demo.vercel.app/)
- 📦 Código da equipe: [guifigueireedo/benevo-project](https://github.com/guifigueireedo/benevo-project)

## Captura de tela

![Tela de entrada do Benevo no computador e no celular: peças penduradas num varal, as palavras "serve" e "sobra" e as contas de doador, ONG e beneficiário](docs/img/preview.png)

## Sobre

O site é a interface completa do sistema, rodando só no navegador, com dados de exemplo em memória. Não é preciso criar conta: a tela inicial pede para escolher quem você quer ser.

- 3 áreas: doador, beneficiário e equipe da ONG
- 19 telas, com rotas por hash (`#/doador/doar`, `#/ong/estoque`)
- 7 ONGs de exemplo no mapa da Região Metropolitana do Recife
- 35 peças com foto real, recortadas do fundo, com créditos em [`frontend/img/CREDITOS.md`](frontend/img/CREDITOS.md)
- Layout responsivo, com barra de abas no celular e menu lateral na ONG

## Áreas do site

| Área | O que a pessoa faz |
|---|---|
| Doador | Vê o resumo e o impacto das doações, registra um novo item e acompanha o que já doou |
| Beneficiário | Guarda o tamanho de cada pessoa da casa, busca no catálogo o que serve, reserva e acompanha os pedidos com o código de retirada |
| ONG | Cadastra pessoas, controla o estoque, confirma retiradas e consulta relatórios |
| ONGs no mapa | Doador e beneficiário encontram a ONG mais próxima e veem o endereço e o horário |

## Decisões de design

- Um varal liga as telas: as peças ficam presas nele e balançam com o mouse, o toque e a rolagem
- Uma cor para cada área: amarelo `#f5b93c` para quem doa, azul `#1f365c` para a família e branco para a ONG, com azul-claro `#9cc8f0` de apoio
- Shrikhand no logo e nas palavras grandes, Gabarito nos títulos e Instrument Sans nos textos
- As animações param para quem pede menos movimento no sistema
- Ícones Phosphor, copiados só os usados, sem dependência extra
- Mapa em 2D com MapLibre, limitado à Região Metropolitana para não consumir dados à toa
- Sem framework e sem etapa de build: arquivos servidos como estão

## Endpoints da API

A API em Spring Boot fica na pasta `backend/`. O site ainda não chama essa API.

| Recurso | Método | Rota |
|---|---|---|
| Autenticação | `POST` | `/auth/login` |
| Doador | `POST` | `/doadores/registrar` |
| Doador | `POST` | `/doadores/login` |
| Beneficiário | `POST` | `/beneficiarios/registrar` |
| Beneficiário | `POST` | `/beneficiarios/validar-acesso` |
| Beneficiário | `POST` | `/beneficiarios/responder-desafio` |
| Beneficiário | `GET` | `/beneficiarios/ajuda-login` |
| Item | `POST` | `/item/cadastrar` |
| Item | `GET` | `/item/buscar` |
| Item | `GET` | `/item/{id}` |
| Item | `PUT` | `/item/atualizar/{id}` |
| Item | `DELETE` | `/item/deletar/{id}` |
| Item | `PUT` | `/item/resgatar/{itemId}` |
| Administração | `GET` | `/admin/ultimos-doadores` |
| Administração | `GET` | `/admin/ultimos-beneficiarios` |
| Administração | `GET` | `/admin/ultimas-doacoes` |

## Stack

**Frontend**
- HTML, CSS e JavaScript com módulos ES, sem framework e sem bundler
- [MapLibre GL JS](https://maplibre.org/) 5.24.1 e tiles do [OpenFreeMap](https://openfreemap.org/)
- [Phosphor Icons](https://phosphoricons.com/)
- Fontes do [Google Fonts](https://fonts.google.com/)

**Backend**
- [Java](https://openjdk.org/) 17
- [Spring Boot](https://spring.io/projects/spring-boot) 3.3.3 (Web, Security, Data MongoDB)
- [MongoDB](https://www.mongodb.com/)
- [Lombok](https://projectlombok.org/)
- [Maven](https://maven.apache.org/)

Não usa React, Vue, TypeScript nem Node.js no projeto.

## Requisitos

- Python 3 (ou qualquer servidor de arquivos estáticos) para o site
- Conexão com a internet, porque fontes, MapLibre e mapa vêm de CDN
- Para o backend: Java 17, Maven e uma instância do MongoDB

## Como rodar localmente

### Site

```bash
git clone https://github.com/joaobatis1a/benevo.git
cd benevo/frontend
python -m http.server 5500
```

Abra `http://localhost:5500`. A tela inicial mostra as três contas para entrar. O site precisa ser servido por HTTP, abrir o arquivo direto com `file://` não funciona.

### Backend

Copie `backend/src/main/resources/application.properties.example` para `application.properties` na mesma pasta e preencha a URI do MongoDB:

```properties
spring.data.mongodb.uri=mongodb+srv://SEU_USUARIO:SUA_SENHA@SEU_CLUSTER.mongodb.net/benevo?retryWrites=true&w=majority
```

Depois rode:

```bash
cd backend
mvn spring-boot:run
```

A API sobe em `http://localhost:8080`. Sem a URI do banco, o backend não inicia. O `application.properties` fica fora do Git para não expor credenciais.

## Deploy

O site é estático e publicado na Vercel. O arquivo [`vercel.json`](vercel.json) aponta a pasta `frontend/` como saída, então não há comando de build.

## Estrutura

```
benevo/
├── backend/            API em Java, Spring Boot e MongoDB
│   └── src/
├── docs/img/           captura de tela usada neste README
├── LICENSE             licença MIT
├── frontend/           site completo, sem build
│   ├── index.html      página única
│   ├── app.js          rotas e navegação entre as telas
│   ├── entrada.js      tela de entrada, com a escolha da conta
│   ├── doador.js       telas de quem doa
│   ├── familia.js      telas da família beneficiária
│   ├── painel.js       painel da ONG
│   ├── ongs.js         mapa e lista de ONGs
│   ├── perfil.js       o que as telas de perfil têm em comum
│   ├── mapa.js         camada do MapLibre: cores, pinos e corda
│   ├── graficos.js     gráficos do painel
│   ├── movimento.js    animações
│   ├── comum.js        componentes usados em todas as telas
│   ├── dados.js        dados de exemplo e estado
│   ├── pecas.js        medidas de cada peça recortada
│   ├── icons.js        ícones Phosphor usados
│   ├── estilos.css     estilos
│   ├── img/            fotos dos itens e créditos
│   └── assets/         logo e favicon
└── vercel.json         pasta de saída da Vercel
```

## Status

- ✅ Site com as áreas de doador, beneficiário e ONG
- ✅ Mapa de ONGs da Região Metropolitana do Recife
- ✅ API REST com cadastro, login e gestão de itens
- 🚧 Ligar o site à API
- 🚧 Hospedar o backend e o banco

## Créditos

Equipe do projeto original, conforme o [repositório da equipe](https://github.com/guifigueireedo/benevo-project):

- [Arthur Figueiredo](https://github.com/guifigueireedo)
- [Ana Beatriz Ferreira](https://github.com/anabeatrizlsf)
- [guiaraujoo](https://github.com/guiaraujoo)
- [Dheferson541](https://github.com/Dheferson541)
- [Pedro Bezerra Velôso](https://github.com/peubzrr07)
- [Enrico Reno](https://github.com/enrico-rns06)
- [José Henrique Amaral](https://github.com/riqueamrl7)

Fotos dos itens do Wikimedia Commons, com autoria e licença em [`frontend/img/CREDITOS.md`](frontend/img/CREDITOS.md). Mapa de [OpenFreeMap](https://openfreemap.org/) e dados do [OpenStreetMap](https://www.openstreetmap.org/copyright).

## Autor

**João Batista Neto**, desenvolvedor front-end.

- GitHub: [@joaobatis1a](https://github.com/joaobatis1a)
- LinkedIn: [joao-batista-silva-neto](https://linkedin.com/in/joao-batista-silva-neto)
- E-mail: profissionalba1is1a@gmail.com

## Licença

Distribuído sob a licença MIT. Veja o arquivo [`LICENSE`](LICENSE).
