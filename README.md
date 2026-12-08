# Dominari Barber Club: homologação

Site de demonstração em https://dominari.pivasolutions.com.br, com agendamento pela PIVA Agenda (empresa `dominari`, horários fictícios).

- `site/config.js`: textos, dados e as partes que formam os adicionais de cada serviço. Serviços, preços e horários oficiais são mudados no painel da PIVA Agenda.
- `site/poste.js`: o poste 3D, sem bibliotecas. A pose dele em cada seção fica em `data-poste` (e `data-poste-m`, telas em pé) no `index.html`.
- Combo é sempre um serviço próprio da tabela; o site nunca soma preços.

Ao mudar CSS ou JS, troque o `?v=` em `site/index.html`. Enviar para `main` publica.
