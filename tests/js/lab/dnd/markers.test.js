import { describe, expect, test } from 'vitest';
import {
    formatMarkerChange,
    getMarkerCatalog,
    normalizeMarkers,
    resetRoundMarkers,
    toggleMarkerOnActor,
} from '../../../../assets/scripts/lab/dnd/markers.js';

describe('combat markers', () => {
    test('exposes the five binary markers', () => {
        expect(getMarkerCatalog().map(marker => marker.id)).toEqual([
            'concentration',
            'reactionUsed',
            'inspiration',
            'advantage',
            'disadvantage',
        ]);
    });

    test('normalizes missing, partial and unknown markers to booleans', () => {
        const none = {
            concentration: false,
            reactionUsed: false,
            inspiration: false,
            advantage: false,
            disadvantage: false,
        };

        expect(normalizeMarkers()).toEqual(none);
        expect(normalizeMarkers(null)).toEqual(none);
        expect(normalizeMarkers({ concentration: 'yes', unknown: true })).toEqual(none);
        expect(normalizeMarkers({ concentration: true })).toEqual({ ...none, concentration: true });
    });

    test('toggles a marker on and off', () => {
        const actor = {};

        expect(toggleMarkerOnActor(actor, 'concentration')).toEqual({ markerId: 'concentration', active: true });
        expect(actor.markers.concentration).toBe(true);
        expect(toggleMarkerOnActor(actor, 'concentration')).toEqual({ markerId: 'concentration', active: false });
        expect(actor.markers.concentration).toBe(false);
        expect(toggleMarkerOnActor(actor, 'unknown')).toBeNull();
    });

    test('turning on advantage turns off disadvantage and the other way round', () => {
        const actor = {};

        toggleMarkerOnActor(actor, 'disadvantage');
        toggleMarkerOnActor(actor, 'advantage');

        expect(actor.markers).toMatchObject({ advantage: true, disadvantage: false });

        toggleMarkerOnActor(actor, 'disadvantage');

        expect(actor.markers).toMatchObject({ advantage: false, disadvantage: true });
    });

    test('resets only the reaction and tells whether it changed', () => {
        const actor = { markers: { reactionUsed: true, concentration: true, inspiration: true } };

        expect(resetRoundMarkers(actor)).toBe(true);
        expect(actor.markers).toMatchObject({
            reactionUsed: false,
            concentration: true,
            inspiration: true,
        });
        expect(resetRoundMarkers(actor)).toBe(false);
    });

    test('describes a marker change for the live region', () => {
        expect(formatMarkerChange('Lia', 'concentration', true)).toBe('Lia : Concentration activé.');
        expect(formatMarkerChange('Lia', 'reactionUsed', false)).toBe('Lia : Réaction utilisée retiré.');
    });
});
