#  Jogo Multiplayer em Tempo Real com PeerJS

Projeto de **jogos multiplayer em tempo real** desenvolvido em **HTML, CSS e JavaScript puro**, utilizando **PeerJS (WebRTC)** para comunicação direta entre jogadores (P2P), sem necessidade de servidor backend para troca de mensagens.

O sistema é capaz de **parear dois jogadores automaticamente** e **sortear aleatoriamente** um jogo para a disputa.

---

##  Visão Geral

Este projeto demonstra, de forma prática e profissional:

* Comunicação **peer-to-peer** em tempo real
* Gerenciamento de múltiplos jogos em um único projeto
* Organização limpa de arquivos front-end
* Uso do PeerJS para multiplayer sem backend complexo

Jogos disponíveis:

* 🟦 **Jogo da Velha**
* ✊✋✌️ **Pedra, Papel e Tesoura**

---

##  Funcionamento do Sistema

1. O jogador acessa o sistema
2. O PeerJS gera automaticamente um **ID único**
3. O sistema pareia dois jogadores disponíveis
4. Um jogo é **sorteado aleatoriamente**
5. Ambos os jogadores disputam o mesmo jogo em tempo real
6. As jogadas são sincronizadas via WebRTC

---

## 📁 Estrutura do Projeto

```bash
JOGOMULTIPLAYER/
│
├── css/
│   ├── index.css
│   ├── jogo-da-velha.css
│   └── pedra-papel-tesoura.css
│
├── js/
│   ├── index.js
│   ├── jogo-da-velha.js
│   └── pedra-papel-tesoura.js
│
├── index.html
├── jogo-da-velha.html
├── pedra-papel-tesoura.html
├── README.md
└── LICENSE
```

---

## 🔗 Integração com PeerJS

O PeerJS é carregado diretamente via CDN em **todas as páginas**, garantindo compatibilidade e simplicidade:

```html
<script src="https://unpkg.com/peerjs@1.5.2/dist/peerjs.min.js"></script>
```

Cada jogo possui seu próprio arquivo JavaScript, mantendo o código isolado e organizado:

```html
<script src="./js/jogo-da-velha.js"></script>
```

```html
<script src="./js/pedra-papel-tesoura.js"></script>
```

```html
<script src="./js/index.js"></script>
```

---

##  Tecnologias Utilizadas

* **HTML5** – Estrutura das páginas
* **CSS3** – Estilização e layout
* **JavaScript (Vanilla)** – Lógica do jogo e comunicação
* **PeerJS** – Conexão P2P via WebRTC
* **WebRTC** – Comunicação em tempo real

---

##  Objetivo do Projeto

Este projeto foi desenvolvido com foco em:

* Aprendizado prático de WebRTC
* Criação de jogos multiplayer sem backend
* Demonstração de arquitetura front-end organizada
* Apresentação profissional para portfólio e LinkedIn

---

##  Como Executar

1. Clone o repositório
2. Abra o arquivo `index.html` em um navegador moderno
3. Abra a aplicação em **duas abas ou dispositivos diferentes**
4. Conecte os jogadores e inicie a partida

>  Recomendado utilizar **Chrome, Edge ou Firefox**.

---

##  Observações Importantes

* O projeto **não utiliza backend**
* A comunicação ocorre diretamente entre os jogadores
* Ideal para estudos, protótipos e demonstrações técnicas

---

##  Autor

Desenvolvido por **Samuel Reges**
Projeto focado em **multiplayer web, lógica de jogos e WebRTC**.

---

##  Considerações Finais

Este projeto demonstra que é possível criar experiências multiplayer robustas utilizando apenas tecnologias web modernas, mantendo simplicidade, performance e organização.

Se você curte **jogos, networking P2P e JavaScript**, este projeto é um excelente ponto de partida.

---

