import { describe, expect, test } from 'vitest';
import { RULES, countPopulation, getCell, gridFromRows, parseRule, stepGrid } from '../../../../assets/scripts/lab/simulations/life/automaton.js';
import { PATTERNS } from '../../../../assets/scripts/lab/simulations/life/patterns.js';

const conway = parseRule(RULES.conway);

function run(grid, generations) {
    let current = grid;

    for (let i = 0; i < generations; i++) {
        current = stepGrid(current, conway);
    }

    return current;
}

// Live cells moved so that the top-left live cell is at (0, 0): compares shapes wherever they are.
function shape(grid) {
    const cells = [];

    for (let row = 0; row < grid.rows; row++) {
        for (let column = 0; column < grid.columns; column++) {
            if (getCell(grid, column, row)) {
                cells.push([column, row]);
            }
        }
    }

    const minColumn = Math.min(...cells.map(([column]) => column));
    const minRow = Math.min(...cells.map(([, row]) => row));

    return cells.map(([column, row]) => `${column - minColumn},${row - minRow}`).sort();
}

describe('PATTERNS', () => {
    test('rows only use "O" and "." and have the same width', () => {
        Object.values(PATTERNS).forEach((rows) => {
            rows.forEach((row) => {
                expect(row).toMatch(/^[O.]+$/);
                expect(row).toHaveLength(rows[0].length);
            });
        });
    });

    test.each(['glider', 'lightweight_spaceship'])('the %s is a spaceship of period 4', (name) => {
        const grid = gridFromRows(PATTERNS[name], 30, 30);
        const later = run(grid, 4);

        expect(shape(later)).toEqual(shape(grid));
        expect(later.cells).not.toEqual(grid.cells);
    });

    test('the pulsar has period 3', () => {
        const grid = gridFromRows(PATTERNS.pulsar, 30, 30);

        expect(run(grid, 3).cells).toEqual(grid.cells);
    });

    test('the Gosper glider gun emits a glider every 30 generations', () => {
        const grid = gridFromRows(PATTERNS.gosper_glider_gun, 80, 50);

        expect(countPopulation(grid)).toBe(36);
        expect(countPopulation(run(grid, 30))).toBe(36 + 5);
        expect(countPopulation(run(grid, 60))).toBe(36 + 10);
    });

    test('the R-pentomino keeps growing from five cells', () => {
        const grid = gridFromRows(PATTERNS.r_pentomino, 80, 50);

        expect(countPopulation(grid)).toBe(5);
        expect(countPopulation(run(grid, 100))).toBeGreaterThan(50);
    });
});
