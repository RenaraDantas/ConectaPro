import i18n from "../i18n";

const areas = {
  advogado: "Advogado",
  artesanato: "Artesanato",
  assistencia_tecnica: "Assistência Técnica",
  cuidadora_crianca: "Babá",
  aulas_privadas: "Explicações",
  beleza_estetica: "Beleza e Estética",
  canalizador: "Canalizador",
  carpintaria: "Carpintaria",
  chaveiro: "Chaveiro",
  climatizacao: "Climatização",
  confeitaria: "Confeitaria",
  costura: "Costura",
  cozinheiro: "Cozinheiro",
  cuidado_animais: "Cuidado de Animais",
  dentista: "Dentista",
  eletricista: "Eletricista",
  entregas: "Entregas",
  faz_tudo: "Faz tudo",
  fotografia: "Fotografia",
  jardinagem: "Jardinagem",
  limpeza: "Limpeza",
  mercado_talho: "Mercado/Talho",
  montagem_moveis: "Montagem de Móveis",
  mudancas: "Mudanças",
  organizacao_eventos: "Organização de Eventos",
  pedreiro: "Pedreiro",
  pintura: "Pintura",
  programacao: "Programação",
  outros: "Outros",
};

const fontes = ["cadastro_prof.areas", "editar_perfil.lista_areas", "feed.areas_atuacao"];
const chavesAntigas: Record<string, string[]> = {
  aulas_privadas: ["Aulas Privadas"],
  limpeza: ["limpezas"],
  mercado_talho: ["mercado/talho"],
  organizacao_eventos: ["organizacao", "organização_eventos"],
};

function normalizar(texto: string) {
  return texto.trim().normalize("NFC").toLowerCase();
}

let nomesPorArea: Map<string, string | null> | undefined;

function criarIndice() {
  const indice = new Map<string, string | null>();

  function adicionar(nome: string, area: string) {
    const chave = normalizar(nome);
    const anterior = indice.get(chave);
    indice.set(chave, anterior === undefined || anterior === area ? area : null);
  }

  for (const [area, valor] of Object.entries(areas)) {
    adicionar(valor, area);
    for (const fonte of fontes) {
      for (const chave of [area, ...(chavesAntigas[area] ?? [])]) {
        const caminho = `${fonte}.${chave}`;
        adicionar(caminho, area);
        for (const idioma of Object.keys(i18n.options.resources ?? {})) {
          const nome = i18n.getResource(idioma, "translation", caminho);
          if (typeof nome === "string") adicionar(nome, area);
        }
      }
    }
  }

  for (const [area, valor] of Object.entries(areas)) {
    indice.set(normalizar(valor), area);
  }
  indice.set(normalizar("Aulas Privadas"), "aulas_privadas");

  return indice;
}

export function identificarArea(valor: string) {
  if (!valor) return null;
  nomesPorArea ??= criarIndice();
  return nomesPorArea.get(normalizar(valor)) ?? null;
}

export function traduzirArea(valor: string) {
  const area = identificarArea(valor);
  return area ? i18n.t(`cadastro_prof.areas.${area}`, { defaultValue: valor }) : valor;
}
