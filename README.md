# ⚓ Batalha Naval — Multiplayer Online

Jogo de Batalha Naval em tempo real com Node.js + Socket.io.
Dois jogadores em PCs diferentes jogam pela internet usando um código de sala.

---

## 🚀 Rodar Localmente (mesma rede)

### 1. Pré-requisitos
- Node.js instalado → https://nodejs.org (versão 16+)

### 2. Instalar dependências
```bash
cd batalha-naval
npm install
```

### 3. Iniciar o servidor
```bash
npm start
```

O terminal vai mostrar:
```
🚢 Batalha Naval rodando em http://localhost:3000
```

### 4. Jogar
- **Você**: acesse http://localhost:3000
- **Oponente na mesma rede**: acesse http://SEU_IP_LOCAL:3000
  - Para descobrir seu IP local: `ipconfig` (Windows) ou `ifconfig` (Mac/Linux)

---

## 🌐 Hospedar Online Gratuitamente (qualquer pessoa no mundo)

### Opção A — Railway (recomendado, grátis)
1. Crie conta em https://railway.app
2. Clique em **New Project → Deploy from GitHub**
3. Faça upload do projeto ou conecte o GitHub
4. Railway detecta automaticamente o Node.js e faz o deploy
5. Você receberá uma URL como `https://batalha-naval-xxxx.railway.app`
6. Compartilhe essa URL com seu amigo!

### Opção B — Render (grátis)
1. Crie conta em https://render.com
2. Clique em **New → Web Service**
3. Conecte seu repositório GitHub
4. Configure:
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
5. Deploy automático — URL pública gerada

### Opção C — Glitch (mais fácil, grátis)
1. Acesse https://glitch.com
2. Clique em **New Project → Import from GitHub**
3. Cole a URL do seu repositório
4. O site fica online automaticamente com URL pública

---

## 📁 Estrutura do Projeto

```
batalha-naval/
├── server.js          ← Servidor Node.js + Socket.io
├── package.json       ← Dependências
├── README.md          ← Este arquivo
└── public/
    └── index.html     ← Frontend do jogo
```

---

## 🎮 Como Jogar

1. **Jogador 1** clica em "CRIAR SALA" → recebe um código de 4 letras
2. **Jogador 2** digita o código e clica em "ENTRAR NA PARTIDA"
3. Ambos posicionam seus navios (5 navios cada)
4. A batalha começa! Turnos alternados — clique no grid inimigo para atacar
5. Quem afundar todos os 5 navios do oponente vence!

### Navios
| Nome          | Tamanho |
|---------------|---------|
| Porta-Aviões  | 5       |
| Encouraçado   | 4       |
| Destróier     | 3       |
| Submarino     | 3       |
| Patrulha      | 2       |

---

## 🛠 Tecnologias
- **Backend**: Node.js + Express + Socket.io
- **Frontend**: HTML/CSS/JS puro (sem framework)
- **Comunicação**: WebSockets em tempo real
