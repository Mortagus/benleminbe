// Small initiative helpers shared by state and rendering modules.
// Random rolls live here; encounter rules and DOM rendering stay elsewhere.
export function rollD20() {
    return Math.floor(Math.random() * 20) + 1;
}

export function getInitiativeClass(actor) {
    if (actor.roll === 20) {
        return 'monster-initiative--critical-success';
    }

    if (actor.roll === 1) {
        return 'monster-initiative--critical-failure';
    }

    return '';
}

export function formatInitiative(actor) {
    if (actor.initiative === null) {
        return '-';
    }

    if (actor.roll === 20) {
        return `${actor.initiative} ★`;
    }

    if (actor.roll === 1) {
        return `${actor.initiative} ⚠`;
    }

    return actor.initiative;
}

export function formatModifier(value) {
    const modifier = Number(value);

    if (Number.isNaN(modifier)) {
        return '-';
    }

    return modifier > 0 ? `+${modifier}` : String(modifier);
}

// A player announces a total, so the natural d20 is derived from it. It is only
// trusted when it lands on a real d20 face; a flat bonus (Bless, inspiration...)
// can push it out of range, in which case it stays unknown (null) and neither the
// critical markers nor the extra turn rule apply.
export function deriveNaturalRoll(total, modifier) {
    if (!Number.isInteger(total) || !Number.isInteger(modifier)) {
        return null;
    }

    const naturalRoll = total - modifier;

    return naturalRoll >= 1 && naturalRoll <= 20 ? naturalRoll : null;
}

// Tooltip separating the natural d20 from the total after the modifier.
export function getInitiativeTooltip(actor) {
    const isPlayer = actor.type === 'player';

    if (actor.initiative === null) {
        return isPlayer ? 'Initiative non saisie.' : 'Initiative non lancée.';
    }

    const modifier = formatModifier(actor.initiativeModifier);
    const finalScore = formatInitiative(actor);

    if (actor.roll === null) {
        return [
            'D20 naturel : inconnu',
            `Modificateur : ${modifier}`,
            `Initiative : ${finalScore}`,
        ].join('\n');
    }

    const tooltip = [
        `D20 naturel : ${actor.roll}`,
        `Modificateur : ${modifier}`,
        `Initiative : ${finalScore}`,
    ];

    if (actor.roll === 20) {
        tooltip.push('', 'Succès critique');
    } else if (actor.roll === 1) {
        tooltip.push('', 'Échec critique');
    }

    return tooltip.join('\n');
}
