// Generate poetic summaries for regions

const templates = {
    high_stability_high_wealth: [
        "{region} prospers. The people dream in gold.",
        "Peace reigns in {region}. Abundance flows.",
        "{region} stands tall. Fortune smiles upon it.",
    ],
    high_stability_low_wealth: [
        "{region} endures. Poverty cannot break their spirit.",
        "In {region}, unity persists despite scarcity.",
        "{region} holds firm. Wealth may fade, but resolve remains.",
    ],
    low_stability_high_wealth: [
        "{region} trembles. Gold cannot buy peace.",
        "Wealth corrupts {region}. Chaos stirs beneath.",
        "{region} fractures. Riches breed discontent.",
    ],
    low_stability_low_wealth: [
        "{region} collapses. Desperation takes root.",
        "Darkness falls on {region}. Hope withers.",
        "{region} breaks. Scarcity breeds violence.",
    ],
    water_scarcity: [
        "Water remembers scarcity.",
        "The wells run dry.",
        "Thirst haunts the land.",
    ],
    food_scarcity: [
        "Hunger gnaws at the soul.",
        "The harvest has failed.",
        "Empty plates, hollow eyes.",
    ],
    energy_scarcity: [
        "The lights flicker and die.",
        "Darkness encroaches.",
        "Power fades from the grid.",
    ],
    war: [
        "Blood stains the earth.",
        "The drums of war echo.",
        "Violence consumes all.",
    ],
    revolution: [
        "The people rise.",
        "Revolution ignites.",
        "The old order crumbles.",
    ],
    tech_breakthrough: [
        "Innovation sparks.",
        "The future arrives.",
        "Knowledge transcends.",
    ],
};

/**
 * Generate a poetic summary for a region
 */
export const generatePoetic = (region) => {
    const { name, stability, wealth, resources } = region;

    let category;

    // Check for specific resource scarcity
    if (resources) {
        if (resources.water < 0.3) {
            category = 'water_scarcity';
        } else if (resources.food < 0.3) {
            category = 'food_scarcity';
        } else if (resources.energy < 0.3) {
            category = 'energy_scarcity';
        }
    }

    // Check for conflict states
    if (!category) {
        if (stability < 0.2) {
            category = 'war';
        } else if (stability < 0.4 && wealth > 0.6) {
            category = 'low_stability_high_wealth';
        } else if (stability < 0.4 && wealth < 0.4) {
            category = 'low_stability_low_wealth';
        } else if (stability > 0.6 && wealth > 0.6) {
            category = 'high_stability_high_wealth';
        } else if (stability > 0.6 && wealth < 0.4) {
            category = 'high_stability_low_wealth';
        }
    }

    // Default to general state
    if (!category) {
        category = stability > 0.5 ? 'high_stability_high_wealth' : 'low_stability_low_wealth';
    }

    const options = templates[category] || templates.high_stability_high_wealth;
    const template = options[Math.floor(Math.random() * options.length)];

    return template.replace('{region}', name);
};

/**
 * Generate poetic event description
 */
export const generateEventPoetic = (event) => {
    const eventPoetry = {
        war: "Steel meets flesh. The earth drinks blood.",
        peace: "Silence descends. Weapons fall silent.",
        revolution: "The masses awaken. Power shifts.",
        disaster: "Nature's wrath unleashed. Civilization trembles.",
        breakthrough: "The veil lifts. Understanding dawns.",
        collapse: "Foundations crumble. Order dissolves.",
    };

    return eventPoetry[event.type] || "The world shifts. Change is inevitable.";
};

/**
 * Generate agent inner monologue preview
 */
export const generateMonologue = (agent) => {
    const { identity, emotional_state } = agent;

    const monologues = {
        fearful: [
            "They're watching... I can feel it.",
            "What if everything falls apart?",
            "I don't trust any of this.",
        ],
        hopeful: [
            "Tomorrow will be better.",
            "We can change things.",
            "There's still a chance.",
        ],
        angry: [
            "This cannot stand.",
            "They will pay for this.",
            "Rage fuels my purpose.",
        ],
        content: [
            "All is as it should be.",
            "Peace, at last.",
            "I am satisfied.",
        ],
    };

    let mood = 'content';
    if (emotional_state) {
        if (emotional_state.fear > 0.6) mood = 'fearful';
        else if (emotional_state.anger > 0.6) mood = 'angry';
        else if (emotional_state.hope > 0.6) mood = 'hopeful';
    }

    const options = monologues[mood];
    return options[Math.floor(Math.random() * options.length)];
};
