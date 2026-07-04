# 90 Dias — Dieta & Treino

App simples (HTML/CSS/JS puro, sem build, sem servidor) para acompanhar a dieta,
o treino e a água dos seus 90 dias. Os dados ficam salvos **só no seu celular**
(localStorage do navegador) — nada é enviado para nenhum servidor.

## Como colocar no GitHub Pages

1. Crie um repositório novo no GitHub (ex: `dieta-90-dias`).
2. Suba **todos** os arquivos desta pasta para a raiz do repositório
   (`index.html`, `style.css`, `app.js`, `manifest.json`, `sw.js`, os `.png`).
   - Pode ser pelo site do GitHub: "Add file" → "Upload files" → arraste tudo → "Commit changes".
3. Vá em **Settings → Pages** do repositório.
4. Em "Source", escolha a branch `main` (ou `master`) e a pasta `/ (root)`. Salve.
5. Espere ~1 minuto. O GitHub vai te dar um link parecido com:
   `https://SEU-USUARIO.github.io/dieta-90-dias/`

## Como instalar no iPhone (iPhone XS, Safari)

**Importante:** isso só funciona pelo navegador **Safari** (não funciona pelo Chrome no iPhone).

1. Abra o link do seu app no **Safari** do iPhone.
2. Toque no ícone de compartilhar (o quadrado com a setinha para cima), na barra de baixo.
3. Role as opções e toque em **"Adicionar à Tela de Início"**.
4. Toque em **"Adicionar"** no canto superior direito.
5. Pronto — vai aparecer um ícone na sua tela de início, e o app abre em tela cheia,
   sem a barra do navegador, como um aplicativo de verdade.

## O que o app guarda

- Cardápio do dia com check nas refeições
- Treino do dia (divisão da semana) com botão de concluído
- Água (com meta diária e botões de +250 ml / +500 ml / +1 L)
- Grade dos 90 dias (toque em qualquer dia passado para editar)
- Peso e cintura, com gráfico de evolução
- Data de início do desafio e meta de água configuráveis em Progresso → Ajustes

## Observação

Se você trocar de celular ou limpar os dados do Safari, o histórico salvo se perde
(ele não é sincronizado com nenhuma nuvem). Se quiser, no futuro dá pra adicionar
sincronização, mas isso exigiria um servidor/login.
