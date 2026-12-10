// Dados públicos de 08/12/2026, a confirmar com o dono (ver PENDENCIAS.md).
window.SITE = {
  dominio: "dominari.pivasolutions.com.br",
  origem: "publica-a-confirmar", // "confirmado" só depois do OK do dono
  indexar: false,
  demonstracao: "Demonstração, com horários fictícios",
  estrutura: "palco",
  ornamento: "assets/poste.js",

  negocio: { nome: "Dominari Barber Club", tipo: "HairSalon", ano: 2026 }, // o schema.org não tem um tipo próprio para barbearia
  pagina: {
    titulo: "Dominari Barber Club | Barbearia na Penha", tituloCompartilhar: "Dominari Barber Club", corTema: "#000000",
    descricao: "Corte, barba e horário marcado na Penha, em São Paulo. Escolha o serviço, o barbeiro e o horário.", descricaoCompartilhar: "Corte, barba e horário marcado na Penha, em São Paulo.",
    imagem: { src: "assets/compartilhar.jpg", largura: 1200, altura: 630, alt: "Logo da Dominari Barber Club: um D dourado com coroa e um poste de barbeiro, sobre fundo preto" },
    fontes: ["assets/fontes/cormorant-garamond.woff2"]
  },
  marca: { favicon: "assets/favicon.png", icone: "assets/icone.png" }, // recortes do logo oficial (Assets/BRanding)

  // Em demonstração o número fica vazio de propósito: nenhum visitante é mandado ao WhatsApp da barbearia.
  // Com o número (só dígitos, 55 + DDD + número), o pedido pelo WhatsApp passa a valer sempre que a agenda estiver desligada ou fora do ar.
  whatsapp: "",
  instagram: "dominaribarberclub",
  mensagens: { pedido: "Olá! Vim pelo site e gostaria de pedir um horário.", duvida: "Olá! Vim pelo site e queria tirar uma dúvida.", semContato: "A agenda está fora do ar agora. Tente de novo em alguns minutos." },
  endereco: { rua: "Av. Amador Bueno da Veiga, 1625", bairro: "Penha de França", cidade: "São Paulo", uf: "SP", cep: "03635-001", comNome: true },
  horario: { confirmado: false, texto: "Terça a sábado, das 9h às 22h\nDomingo e segunda, das 8h às 22h", schema: ["Tu-Sa 09:00-22:00", "Su-Mo 08:00-22:00"] },
  pagamento: "Dinheiro, PIX, débito e crédito",
  comodidades: "Wi-fi e acessibilidade. Atende crianças.",
  profissionais: [{ nome: "John Kennedy" }, { nome: "Luan Rodrigues" }, { nome: "Vinicius Soares" }],

  acao: { agenda: "Agendar horário", pedido: "Pedir horário" },
  secoes: [
    { tipo: "abertura", letreiro: "Domınari", texto: "Corte, barba e horário marcado na Penha, em São Paulo." }, // o "ı" sem pingo recebe a bola do poste
    { tipo: "servicos", menu: "Serviços", titulo: "O que vamos fazer hoje?", exemploBusca: "Ex.: sobrancelha" },
    { tipo: "profissionais", ancora: "equipe", menu: "Barbeiros", titulo: "Quem vai te atender", texto: { agenda: "Na hora de agendar, escolha o seu barbeiro ou marque com qualquer um que esteja livre.", pedido: "Tem um barbeiro preferido? Conte na conversa." } },
    { tipo: "local", menu: "Onde fica", titulo: "Onde fica" }
  ],
  modulos: { agenda: { ativo: true, base: "https://agenda.pivasolutions.com.br/v1", empresa: "dominari" } },

  // Escolha em dois passos. "partes" formam os serviços: "achar" são trechos do código, os mais longos primeiro.
  // Cada combinação oferecida é um serviço da lista, com preço próprio. Nada é somado.
  montagem: {
    bases: [{ nome: "Corte", partes: ["corte"] }, { nome: "Barba", partes: ["barba"] }, { nome: "Corte e barba", partes: ["corte", "barba"] }, { nome: "Outro serviço", partes: [] }],
    partes: [
      { id: "corte", nome: "corte", achar: ["corte"] },
      { id: "barba", nome: "barba", achar: ["barba"] },
      { id: "sobrancelha", nome: "sobrancelha", achar: ["sobrancelha"] },
      { id: "acabamento", nome: "acabamento", achar: ["acabamento"] },
      { id: "limpeza", nome: "limpeza de pele", achar: ["limpeza-de-pele-superficial","limpeza-de-pele"] },
      { id: "hidratacao", nome: "hidratação", achar: ["hidratacao"] },
      { id: "cera-nariz", nome: "cera no nariz", achar: ["cera-nariz"] },
      { id: "cera-orelha", nome: "cera na orelha", achar: ["cera-orelha","orelha"] },
      { id: "penteado", nome: "penteado", achar: ["penteado"] },
      { id: "camuflagem", nome: "camuflagem", achar: ["camuflagem"] },
      { id: "luzes", nome: "luzes", achar: ["luzes"] },
      { id: "platinado", nome: "platinado", achar: ["platinado"] },
      { id: "coloracao", nome: "coloração", achar: ["coloracao-preto-colorido"] },
      { id: "relaxamento", nome: "relaxamento", achar: ["relaxamento"] },
      { id: "progressiva", nome: "progressiva", achar: ["progressiva"] },
      { id: "botox", nome: "botox", achar: ["botox"] }
    ]
  },
  categorias: [{ id: "Corte e acabamento", nome: "Corte e acabamento" }, { id: "Barba", nome: "Barba" }, { id: "Combos de corte e barba", nome: "Combos de corte e barba" }, { id: "Combos de corte", nome: "Combos de corte" }, { id: "Outros combos", nome: "Outros combos" }, { id: "Química e coloração", nome: "Química e coloração" }, { id: "Estética e cera", nome: "Estética e cera" }],
  // Reserva: só aparece se a agenda não responder. Com a agenda no ar, nome, preço e duração vêm do painel dela.
  // aPartir: valor mostrado como "a partir de" quando o serviço não tem preço fechado.
  servicos: [
    { codigo: "corte", categoria: "Corte e acabamento", nome: "Corte", duracao: 60, preco: 50, destaque: true },
    { codigo: "corte-e-barba", categoria: "Combos de corte e barba", nome: "Corte e Barba", duracao: 60, preco: 90, destaque: true },
    { codigo: "corte-e-botox", categoria: "Combos de corte", nome: "Corte e Botox", duracao: 120, preco: 130 },
    { codigo: "corte-e-camuflagem", categoria: "Combos de corte", nome: "Corte e Camuflagem", duracao: 60, preco: 80 },
    { codigo: "corte-e-cera-nariz", categoria: "Combos de corte", nome: "Corte e Cera Nariz", duracao: 60, preco: 65 },
    { codigo: "corte-e-cera-orelha", categoria: "Combos de corte", nome: "Corte e Cera Orelha", duracao: 60, preco: 65 },
    { codigo: "corte-e-hidratacao", categoria: "Combos de corte", nome: "Corte e Hidratação", duracao: 60, preco: 70 },
    { codigo: "corte-e-limpeza-de-pele-superficial", categoria: "Combos de corte", nome: "Corte e Limpeza de Pele Superficial", duracao: 60, preco: 75 },
    { codigo: "corte-e-luzes", categoria: "Combos de corte", nome: "Corte e Luzes", duracao: 120, preco: 150 },
    { codigo: "corte-e-penteado", categoria: "Combos de corte", nome: "Corte e Penteado", duracao: 60, preco: 70 },
    { codigo: "corte-e-platinado", categoria: "Combos de corte", nome: "Corte e Platinado", duracao: 180, preco: 230 },
    { codigo: "corte-e-progressiva", categoria: "Combos de corte", nome: "Corte e Progressiva", duracao: 120, preco: 130 },
    { codigo: "corte-e-relaxamento", categoria: "Combos de corte", nome: "Corte e Relaxamento", duracao: 60, preco: 70 },
    { codigo: "corte-e-sobrancelha", categoria: "Combos de corte", nome: "Corte e Sobrancelha", duracao: 60, preco: 65 },
    { codigo: "corte-barba-e-camuflagem", categoria: "Combos de corte e barba", nome: "Corte, Barba e Camuflagem", duracao: 75, preco: 120 },
    { codigo: "corte-barba-e-cera-nariz", categoria: "Combos de corte e barba", nome: "Corte, Barba e Cera Nariz", duracao: 60, preco: 105 },
    { codigo: "corte-barba-e-hidratacao", categoria: "Combos de corte e barba", nome: "Corte, Barba e Hidratação", duracao: 75, preco: 110 },
    { codigo: "corte-barba-e-limpeza-de-pele", categoria: "Combos de corte e barba", nome: "Corte, Barba e Limpeza de Pele", duracao: 75, preco: 120 },
    { codigo: "corte-barba-e-sobrancelha", categoria: "Combos de corte e barba", nome: "Corte, Barba e Sobrancelha", duracao: 60, preco: 100 },
    { codigo: "corte-barba-limpeza-de-pele-e-hidratacao", categoria: "Combos de corte e barba", nome: "Corte, Barba, Limpeza de Pele e Hidratação", duracao: 90, preco: 140 },
    { codigo: "corte-barba-sobrancelha-e-cera-nariz", categoria: "Combos de corte e barba", nome: "Corte, Barba, Sobrancelha e Cera Nariz", duracao: 60, preco: 115 },
    { codigo: "corte-barba-sobrancelha-e-limpeza-de-pele", categoria: "Combos de corte e barba", nome: "Corte, Barba, Sobrancelha e Limpeza de Pele", duracao: 75, preco: 130 },
    { codigo: "corte-cera-nariz-e-limpeza-de-pele", categoria: "Combos de corte", nome: "Corte, Cera Nariz e Limpeza de Pele", duracao: 60, preco: 95 },
    { codigo: "corte-cera-nariz-e-orelha", categoria: "Combos de corte", nome: "Corte, Cera Nariz e Orelha", duracao: 60, preco: 80 },
    { codigo: "corte-cera-orelha-e-limpeza-de-pele", categoria: "Combos de corte", nome: "Corte, Cera Orelha e Limpeza de Pele", duracao: 60, preco: 95 },
    { codigo: "corte-sobrancelha-e-cera-nariz", categoria: "Combos de corte", nome: "Corte, Sobrancelha e Cera Nariz", duracao: 60, preco: 80 },
    { codigo: "corte-sobrancelha-e-hidratacao", categoria: "Combos de corte", nome: "Corte, Sobrancelha e Hidratação", duracao: 60, preco: 85 },
    { codigo: "corte-sobrancelha-e-limpeza-de-pele", categoria: "Combos de corte", nome: "Corte, Sobrancelha e Limpeza de Pele", duracao: 60, preco: 95 },
    { codigo: "corte-sobrancelha-e-luzes", categoria: "Combos de corte", nome: "Corte, Sobrancelha e Luzes", duracao: 150, preco: 165 },
    { codigo: "corte-sobrancelha-e-relaxamento", categoria: "Combos de corte", nome: "Corte, Sobrancelha e Relaxamento", duracao: 60, preco: 85 },
    { codigo: "corte-sobrancelha-cera-nariz-e-limpeza-de-pele", categoria: "Combos de corte", nome: "Corte, Sobrancelha, Cera Nariz e Limpeza de Pele", duracao: 60, preco: 110 },
    { codigo: "barba", categoria: "Barba", nome: "Barba", duracao: 30, preco: 45, destaque: true },
    { codigo: "barba-e-acabamento", categoria: "Outros combos", nome: "Barba e Acabamento", duracao: 60, preco: 60 },
    { codigo: "barba-e-sobrancelha", categoria: "Outros combos", nome: "Barba e Sobrancelha", duracao: 30, preco: 60 },
    { codigo: "barba-acabamento-e-sobrancelha", categoria: "Outros combos", nome: "Barba, Acabamento e Sobrancelha", duracao: 45, preco: 80 },
    { codigo: "acabamento", categoria: "Corte e acabamento", nome: "Acabamento", duracao: 15, preco: 20 },
    { codigo: "acabamento-e-cera-orelha", categoria: "Outros combos", nome: "Acabamento e Cera Orelha", duracao: 15, preco: 35 },
    { codigo: "acabamento-e-sobrancelha", categoria: "Outros combos", nome: "Acabamento e Sobrancelha", duracao: 15, preco: 35 },
    { codigo: "cera-nariz", categoria: "Estética e cera", nome: "Cera Nariz", duracao: 15, preco: 15 },
    { codigo: "cera-orelha", categoria: "Estética e cera", nome: "Cera Orelha", duracao: 15, preco: 15 },
    { codigo: "limpeza-de-pele-superficial", categoria: "Estética e cera", nome: "Limpeza de Pele Superficial", duracao: 30, preco: 30 },
    { codigo: "sobrancelha", categoria: "Estética e cera", nome: "Sobrancelha", duracao: 15, preco: 15 },
    { codigo: "botox", categoria: "Química e coloração", nome: "Botox", duracao: 60, preco: 80 },
    { codigo: "coloracao-preto-colorido", categoria: "Química e coloração", nome: "Coloração Preto/Colorido", duracao: 30, preco: 50 },
    { codigo: "luzes", categoria: "Química e coloração", nome: "Luzes", duracao: 60, preco: null, aPartir: 100 },
    { codigo: "penteado", categoria: "Corte e acabamento", nome: "Penteado", duracao: 15, preco: 15 },
    { codigo: "platinado", categoria: "Química e coloração", nome: "Platinado", duracao: 180, preco: 180 },
    { codigo: "progressiva", categoria: "Química e coloração", nome: "Progressiva", duracao: 60, preco: 80 },
    { codigo: "relaxamento", categoria: "Química e coloração", nome: "Relaxamento", duracao: 15, preco: 20 }
  ]
};
