import { describe, expect, test } from 'vitest';
import {
    RULES,
    cellsOnLine,
    countPopulation,
    createGrid,
    getCell,
    gridFromRows,
    parseRule,
    randomGrid,
    setCell,
    stepGrid,
} from '../../../../assets/scripts/lab/simulations/life/automaton.js';

const conway = parseRule(RULES.conway);

// Live cells as "column,row" strings, easy to compare whatever the order.
function liveCells(grid) {
    const cells = [];

    for (let row = 0; row < grid.rows; row++) {
        for (let column = 0; column < grid.columns; column++) {
            if (getCell(grid, column, row)) {
                cells.push(`${column},${row}`);
            }
        }
    }

    return cells;
}

function run(grid, rule, generations) {
    let current = grid;

    for (let i = 0; i < generations; i++) {
        current = stepGrid(current, rule);
    }

    return current;
}

describe('parseRule', () => {
    test('reads the birth and survival counts of the B/S notation', () => {
        const rule = parseRule('B36/S23');

        expect(rule.birth).toEqual([false, false, false, true, false, false, true, false, false]);
        expect(rule.survival).toEqual([false, false, true, true, false, false, false, false, false]);
    });

    test('accepts an empty survival part', () => {
        expect(parseRule('B2/S').survival.every((survives) => !survives)).toBe(true);
    });

    test('rejects a malformed notation', () => {
        expect(() => parseRule('23/3')).toThrow();
        expect(() => parseRule('B9/S23')).toThrow();
    });

    test('every named rule parses', () => {
        expect(Object.values(RULES)).toEqual(['B3/S23', 'B36/S23', 'B2/S', 'B3678/S34678']);
        Object.values(RULES).forEach((notation) => expect(() => parseRule(notation)).not.toThrow());
    });
});

describe('grid', () => {
    test('setCell wraps coordinates around the edges', () => {
        const grid = createGrid(5, 4);

        setCell(grid, -1, -1, true);

        expect(getCell(grid, 4, 3)).toBe(true);
        expect(countPopulation(grid)).toBe(1);
    });

    test('gridFromRows centres a pattern written with "O" for live cells', () => {
        const grid = gridFromRows(['OO', 'OO'], 6, 6);

        expect(liveCells(grid)).toEqual(['2,2', '3,2', '2,3', '3,3']);
    });

    test('randomGrid fills about the requested share of cells', () => {
        let seed = 1;
        const random = () => {
            seed = (seed * 16807) % 2147483647;

            return seed / 2147483647;
        };
        const grid = randomGrid(100, 100, random, 0.3);

        expect(countPopulation(grid) / 10000).toBeCloseTo(0.3, 1);
    });
});

describe('stepGrid with Conway rule', () => {
    test('leaves the previous grid untouched', () => {
        const grid = gridFromRows(['OOO'], 5, 5);
        const before = liveCells(grid);

        stepGrid(grid, conway);

        expect(liveCells(grid)).toEqual(before);
    });

    test.each([
        ['block', ['OO', 'OO']],
        ['beehive', ['.OO.', 'O..O', '.OO.']],
        ['loaf', ['.OO.', 'O..O', '.O.O', '..O.']],
    ])('the %s is a still life', (_name, rows) => {
        const grid = gridFromRows(rows, 10, 10);

        expect(liveCells(stepGrid(grid, conway))).toEqual(liveCells(grid));
    });

    test.each([
        ['blinker', ['OOO'], 2],
        ['toad', ['.OOO', 'OOO.'], 2],
        [
            'pulsar',
            [
                '..OOO...OOO..',
                '.............',
                'O....O.O....O',
                'O....O.O....O',
                'O....O.O....O',
                '..OOO...OOO..',
                '.............',
                '..OOO...OOO..',
                'O....O.O....O',
                'O....O.O....O',
                'O....O.O....O',
                '.............',
                '..OOO...OOO..',
            ],
            3,
        ],
    ])('the %s oscillates with its period', (_name, rows, period) => {
        const grid = gridFromRows(rows, 20, 20);

        expect(liveCells(stepGrid(grid, conway))).not.toEqual(liveCells(grid));
        expect(liveCells(run(grid, conway, period))).toEqual(liveCells(grid));
    });

    test('a lone cell dies', () => {
        expect(countPopulation(stepGrid(gridFromRows(['O'], 5, 5), conway))).toBe(0);
    });

    test('the glider crosses the edges and comes back to its starting place', () => {
        // A glider moves one cell diagonally every 4 generations: on a 10x10 torus it is back after 40.
        const grid = gridFromRows(['.O.', '..O', 'OOO'], 10, 10);

        const halfway = run(grid, conway, 20);
        expect(countPopulation(halfway)).toBe(5);
        expect(liveCells(halfway)).not.toEqual(liveCells(grid));

        expect(liveCells(run(grid, conway, 40))).toEqual(liveCells(grid));
    });
});

describe('stepGrid with the variant rules', () => {
    test('HighLife gives birth with six neighbours, Conway does not', () => {
        // The centre cell is dead with six live neighbours.
        const grid = gridFromRows(['OOO', '...', 'OOO'], 7, 7);
        const centre = [3, 3];

        expect(getCell(stepGrid(grid, parseRule(RULES.highlife)), ...centre)).toBe(true);
        expect(getCell(stepGrid(grid, conway), ...centre)).toBe(false);
    });

    test('in Seeds every live cell dies at each generation', () => {
        const grid = gridFromRows(['OO', 'OO'], 8, 8);
        const next = stepGrid(grid, parseRule(RULES.seeds));

        liveCells(grid).forEach((cell) => expect(liveCells(next)).not.toContain(cell));
        expect(countPopulation(next)).toBeGreaterThan(0);
    });

    test('Day & Night treats live and dead cells symmetrically', () => {
        const dayAndNight = parseRule(RULES.day_and_night);
        const grid = gridFromRows(['.O..', 'OOO.', '.O.O', 'OO..'], 12, 12);
        const inverted = createGrid(12, 12);

        for (let row = 0; row < 12; row++) {
            for (let column = 0; column < 12; column++) {
                setCell(inverted, column, row, !getCell(grid, column, row));
            }
        }

        const next = stepGrid(grid, dayAndNight);
        const nextInverted = stepGrid(inverted, dayAndNight);

        expect(countPopulation(next) + countPopulation(nextInverted)).toBe(144);
        for (let row = 0; row < 12; row++) {
            for (let column = 0; column < 12; column++) {
                expect(getCell(nextInverted, column, row)).toBe(!getCell(next, column, row));
            }
        }
    });
});

describe('cellsOnLine', () => {
    test('links two cells without gaps, both ends included', () => {
        expect(cellsOnLine({ column: 0, row: 0 }, { column: 4, row: 2 })).toEqual([
            { column: 0, row: 0 },
            { column: 1, row: 1 },
            { column: 2, row: 1 },
            { column: 3, row: 2 },
            { column: 4, row: 2 },
        ]);
    });

    test('a single cell gives itself', () => {
        expect(cellsOnLine({ column: 3, row: 5 }, { column: 3, row: 5 })).toEqual([{ column: 3, row: 5 }]);
    });
});
