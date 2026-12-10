import { describe, expect, test } from 'vitest';
import { MIN_COLUMNS, MIN_ROWS, cellAtPoint, gridDimensions } from '../../../../assets/scripts/lab/simulations/life/renderer.js';

describe('gridDimensions', () => {
    test('gives about ten pixels per cell on a wide container, with a 16:9 grid when the height allows it', () => {
        expect(gridDimensions(920, 1000)).toEqual({ columns: 92, rows: 52 });
    });

    test('switches to a 4:3 grid on a narrow screen, keeping enough columns for the Gosper glider gun', () => {
        expect(gridDimensions(320, 1000)).toEqual({ columns: MIN_COLUMNS, rows: 30 });
    });

    test('drops rows, not cell size, so the grid fits the maximum height', () => {
        // 1228 px wide: 122 columns of about 10.07 px; 480 px tall fits 47 full rows instead of 69.
        expect(gridDimensions(1228, 480)).toEqual({ columns: 122, rows: 47 });
    });

    test('keeps a minimum number of rows on a very low screen', () => {
        expect(gridDimensions(1228, 50)).toEqual({ columns: 122, rows: MIN_ROWS });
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
