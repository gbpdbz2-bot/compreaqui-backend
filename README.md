# compreaqui-backend

Backend Node.js + Express para o CompreAqui (marketplace local).

## Conteúdo
- `server.js` - inicia o servidor e monta rotas
- `routes/auth.js` - rotas de autenticação (register, login, google-login, me)
- `users.js` - armazenamento em memória (trocar por MongoDB em produção)

## Variáveis de ambiente
Crie um arquivo `.env` com:

```
PORT=10000
JWT_SECRET=uma_chave_segura_aqui
GOOGLE_CLIENT_ID=1045295315843-5jcvdoh6gpudf7h5estob5d8db1ptmkp.apps.googleusercontent.com
```

## Como rodar localmente
```bash
npm install
node server.js
```

## Deploy
1. Suba este repositório no GitHub (na raiz os arquivos `package.json`, `server.js`, etc).
2. Conecte o repositório ao Render (New → Web Service).
3. Configure as Environment Variables no painel do Render.
4. Deploy.