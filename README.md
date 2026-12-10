# Dominari Barber Club: homologação

Site de demonstração em https://dominari.pivasolutions.com.br, feito com o PIVA Serviços (estrutura "palco") e com agendamento pela PIVA Agenda (empresa `dominari`, horários fictícios).

- Tudo do cliente: `site/config.js`, `site/tema.css` e `site/assets/`. Não edite `site/nucleo/`: correção de base é feita em `piva-servicos`.
- Serviços, preços e horários oficiais são mudados no painel da PIVA Agenda. A lista do config vale só se a agenda não responder.
- `site/assets/poste.js`: o poste 3D, sem bibliotecas. A pose dele em cada seção fica em `POSES`.
- Logo oficial (de `Assets/BRanding/DOMINARI-SEM-FUNDO-FULL.png`): `favicon.png` e `icone.png` são o D com coroa e poste, sem os arcos; `compartilhar.jpg` é o logo completo com a frase; `logo.webp` é o selo do rodapé, posto pelo `tema.css`. O letreiro "Domınari" da abertura continua em texto.
- Combo é sempre um serviço próprio da tabela; o site nunca soma preços.

Enviar para `main` monta as páginas e publica.
