const POKEAPI_BASE_URL = "https://pokeapi.co/api/v2/pokemon";

const TYPE_COLORS = {
  normal: "#a8a77a",
  fire: "#ee8130",
  water: "#6390f0",
  electric: "#f7d02c",
  grass: "#7ac74c",
  ice: "#96d9d6",
  fighting: "#c22e28",
  poison: "#a33ea1",
  ground: "#e2bf65",
  flying: "#a98ff3",
  psychic: "#f95587",
  bug: "#a6b91a",
  rock: "#b6a136",
  ghost: "#735797",
  dragon: "#6f35fc",
  dark: "#705746",
  steel: "#b7b7ce",
  fairy: "#d685ad",
};

const STAT_LABELS = {
  hp: "HP",
  attack: "Ataque",
  defense: "Defesa",
  "special-attack": "Atq. Esp.",
  "special-defense": "Def. Esp.",
  speed: "Velocidade",
};

const form = document.getElementById("pokemon-form");
const input = document.getElementById("pokemon-input");
const searchBtn = document.getElementById("search-btn");
const statusMessage = document.getElementById("status-message");
const pokemonCard = document.getElementById("pokemon-card");
const suggestionButtons = document.querySelectorAll(".chip");

const elements = {
  id: document.getElementById("pokemon-id"),
  name: document.getElementById("pokemon-name"),
  types: document.getElementById("pokemon-types"),
  sprite: document.getElementById("pokemon-sprite"),
  height: document.getElementById("pokemon-height"),
  weight: document.getElementById("pokemon-weight"),
  abilities: document.getElementById("pokemon-abilities"),
  stats: document.getElementById("pokemon-stats"),
};

/**
 * Exibe mensagem de carregamento ou erro na interface.
 * @param {string} text
 * @param {"loading" | "error"} type
 */
function showStatus(text, type) {
  statusMessage.textContent = text;
  statusMessage.className = `status-message ${type}`;
  pokemonCard.classList.add("hidden");
}

function hideStatus() {
  statusMessage.className = "status-message hidden";
  statusMessage.textContent = "";
}

/**
 * Busca os dados de um Pokémon na PokeAPI usando fetch().
 * @param {string} pokemonQuery
 * @returns {Promise<object>}
 */
async function fetchPokemon(pokemonQuery) {
  const normalized = pokemonQuery.trim().toLowerCase();
  if (!normalized) {
    throw new Error("Digite o nome ou número de um Pokémon.");
  }

  const response = await fetch(`${POKEAPI_BASE_URL}/${encodeURIComponent(normalized)}`);

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`Pokémon "${pokemonQuery.trim()}" não encontrado.`);
    }
    throw new Error(`Erro ao consultar a PokeAPI (HTTP ${response.status}).`);
  }

  return response.json();
}

/**
 * Renderiza os dados retornados pela API no cartão da página.
 * @param {object} pokemon
 */
function renderPokemon(pokemon) {
  elements.id.textContent = `#${String(pokemon.id).padStart(3, "0")}`;
  elements.name.textContent = pokemon.name.replace(/-/g, " ");

  const artwork =
    pokemon.sprites?.other?.["official-artwork"]?.front_default ||
    pokemon.sprites?.front_default ||
    "";

  elements.sprite.src = artwork;
  elements.sprite.alt = `Imagem de ${pokemon.name}`;

  // Altura vem em decímetros (÷ 10 = metros) e peso em hectogramas (÷ 10 = kg)
  elements.height.textContent = `${(pokemon.height / 10).toFixed(1)} m`;
  elements.weight.textContent = `${(pokemon.weight / 10).toFixed(1)} kg`;

  const abilityNames = pokemon.abilities
    .map((item) => item.ability.name.replace(/-/g, " "))
    .join(", ");
  elements.abilities.textContent = abilityNames || "Nenhuma";

  elements.types.replaceChildren();
  for (const entry of pokemon.types) {
    const typeName = entry.type.name;
    const badge = document.createElement("span");
    badge.className = "type-badge";
    badge.textContent = typeName;
    badge.style.backgroundColor = TYPE_COLORS[typeName] || "#64748b";
    elements.types.appendChild(badge);
  }

  elements.stats.replaceChildren();
  for (const entry of pokemon.stats) {
    const row = document.createElement("div");
    row.className = "stat-row";

    const label = document.createElement("span");
    label.className = "stat-name";
    label.textContent = STAT_LABELS[entry.stat.name] || entry.stat.name;

    const value = document.createElement("span");
    value.className = "stat-value";
    value.textContent = String(entry.base_stat);

    const barBg = document.createElement("div");
    barBg.className = "stat-bar-bg";

    const barFill = document.createElement("div");
    barFill.className = "stat-bar-fill";
    const percentage = Math.min((entry.base_stat / 200) * 100, 100);
    barFill.style.width = `${percentage}%`;

    barBg.appendChild(barFill);
    row.append(label, value, barBg);
    elements.stats.appendChild(row);
  }

  hideStatus();
  pokemonCard.classList.remove("hidden");
}

async function handleSearch(query) {
  searchBtn.disabled = true;
  showStatus("Buscando Pokémon na PokeAPI...", "loading");

  try {
    const data = await fetchPokemon(query);
    renderPokemon(data);
  } catch (error) {
    showStatus(error.message || "Não foi possível carregar os dados.", "error");
  } finally {
    searchBtn.disabled = false;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  handleSearch(input.value);
});

suggestionButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const pokemon = button.dataset.pokemon || "";
    input.value = pokemon;
    handleSearch(pokemon);
  });
});
