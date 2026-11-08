import { describe, expect, test } from 'vitest';
import {
    deriveNaturalRoll,
    formatInitiative,
    getInitiativeTooltip,
} from '../../../../assets/scripts/lab/dnd/initiative.js';

describe('initiative helpers', () => {
    test('derives the natural roll only when it is a real d20 face', () => {
        expect(deriveNaturalRoll(17, 5)).toBe(12);
        expect(deriveNaturalRoll(1, 0)).toBe(1);
        expect(deriveNaturalRoll(20, 0)).toBe(20);
        expect(deriveNaturalRoll(25, 5)).toBe(20);
        expect(deriveNaturalRoll(26, 5)).toBeNull();
        expect(deriveNaturalRoll(5, 5)).toBeNull();
        expect(deriveNaturalRoll(null, 5)).toBeNull();
        expect(deriveNaturalRoll(12, null)).toBeNull();
    });

    test('does not mark a total of 20 as a natural 20 when the natural roll is unknown or lower', () => {
        expect(formatInitiative({ initiative: 20, roll: 15 })).toBe(20);
        expect(formatInitiative({ initiative: 20, roll: null })).toBe(20);
        expect(formatInitiative({ initiative: 20, roll: 20 })).toBe('20 ★');
        expect(formatInitiative({ initiative: 1, roll: 1 })).toBe('1 ⚠');
    });

    test('separates the natural d20, the modifier and the total in the tooltip', () => {
        expect(getInitiativeTooltip({
            type: 'player',
            initiative: 17,
            roll: 12,
            initiativeModifier: 5,
        })).toBe('D20 naturel : 12\nModificateur : +5\nInitiative : 17');

        expect(getInitiativeTooltip({
            type: 'player',
            initiative: 25,
            roll: 20,
            initiativeModifier: 5,
        })).toBe('D20 naturel : 20\nModificateur : +5\nInitiative : 25 ★\n\nSuccès critique');

        expect(getInitiativeTooltip({
            type: 'player',
            initiative: 27,
            roll: null,
            initiativeModifier: 5,
        })).toBe('D20 naturel : inconnu\nModificateur : +5\nInitiative : 27');
    });

    test('keeps the specific message when no initiative exists yet', () => {
        expect(getInitiativeTooltip({ type: 'player', initiative: null, roll: null }))
            .toBe('Initiative non saisie.');
        expect(getInitiativeTooltip({ type: 'aberration', initiative: null, roll: null }))
            .toBe('Initiative non lancée.');
    });
});
