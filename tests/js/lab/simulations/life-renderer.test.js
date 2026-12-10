import { describe, expect, test } from 'vitest';
import { MIN_COLUMNS, cellAtPoint, gridDimensions } from '../../../../assets/scripts/lab/simulations/life/renderer.js';

describe('gridDimensions', () => {
    test('gives about ten pixels per cell on a wide container, with a 16:9 grid', () => {
        expect(gridDimensions(920)).toEqual({ columns: 92, rows: 52 });
    });

    test('keeps enough columns for the Gosper glider gun on a narrow screen', () => {
        expect(gridDimensions(320)).toEqual({ columns: MIN_COLUMNS, rows: 23 });
    });
});

describe('cellAtPoint', () => {
    const grid = { columns: 40, rows: 20 };

    test('converts canvas pixels to a cell, whatever the displayed cell size', () => {
        expect(cellAtPoint(0, 0, 400, grid)).toEqual({ column: 0, row: 0 });
        expect(cellAtPoint(399, 199, 400, grid)).toEqual({ column: 39, row: 19 });
        expect(cellAtPoint(25, 15, 200, grid)).toEqual({ column: 5, row: 3 });
    });

    test('returns null outside the grid', () => {
        expect(cellAtPoint(-1, 5, 400, grid)).toBeNull();
        expect(cellAtPoint(5, 200, 400, grid)).toBeNull();
    });
});
