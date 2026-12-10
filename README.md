# Dominari Barber Club: homologação

Site de demonstração em https://dominari.pivasolutions.com.br, feito com o PIVA Serviços (estrutura "palco") e com agendamento pela PIVA Agenda (empresa `dominari`, horários fictícios).

- Tudo do cliente: `site/config.js`, `site/tema.css` e `site/assets/`. Não edite `site/nucleo/`: correção de base é feita em `piva-servicos`.
- Serviços, preços e horários oficiais são mudados no painel da PIVA Agenda. A lista do config vale só se a agenda não responder.
- `site/assets/poste.js`: começa pela abertura (o logo oficial em 4 camadas `abertura-*.webp`, com luz, pó dourado, grão, brilho e foco no ponteiro; o estilo fica no fim do `tema.css`) e segue com o poste 3D, sem bibliotecas. A pose do poste em cada seção fica em `POSES`; na abertura ele fica invisível em cima do poste do D e sai dele com a rolagem.
- O botão "Pausar animação" para todo o movimento. Com movimento reduzido, a abertura fica parada e o poste 3D não aparece.
- Logo oficial (de `Assets/BRanding/DOMINARI-SEM-FUNDO-FULL.png`): `favicon.png` e `icone.png` são o D com coroa e poste, sem os arcos; `compartilhar.jpg` é o logo completo com a frase; `logo.webp` é o selo do rodapé, posto pelo `tema.css`. O letreiro em texto da abertura deu lugar ao logo (10/12).
- Combo é sempre um serviço próprio da tabela; o site nunca soma preços.

Enviar para `main` monta as páginas e publica.
