/**
 * Life-like cellular automaton on a wrapping (toroidal) grid, as pure logic: no DOM, no rendering.
 *
 * A grid is { columns, rows, cells } where `cells` is a flat Uint8Array (1 = alive): the cell at
 * (column, row) is stored at index row * columns + column.
 */

/** Named rules offered on the page, in B/S notation (B = neighbour counts giving birth, S = counts letting a cell survive). */
export const RULES = {
    conway: 'B3/S23',
    highlife: 'B36/S23',
    seeds: 'B2/S',
    day_and_night: 'B3678/S34678',
};

const RULE_PATTERN = /^B([0-8]*)\/S([0-8]*)$/;

/**
 * @param {string} notation For example "B3/S23".
 * @returns {{ birth: boolean[], survival: boolean[] }} Indexed by the number of live neighbours (0 to 8).
 */
export function parseRule(notation) {
    const match = RULE_PATTERN.exec(notation);

    if (!match) {
        throw new Error(`Invalid rule notation: ${notation}`);
    }

    const toTable = (digits) => Array.from({ length: 9 }, (_, count) => digits.includes(String(count)));

    return { birth: toTable(match[1]), survival: toTable(match[2]) };
}

export function createGrid(columns, rows) {
    return { columns, rows, cells: new Uint8Array(columns * rows) };
}

function wrap(value, size) {
    return ((value % size) + size) % size;
}

export function getCell(grid, column, row) {
    return grid.cells[wrap(row, grid.rows) * grid.columns + wrap(column, grid.columns)] === 1;
}

/** Mutates the grid in place (used while drawing); coordinates wrap around the edges. */
export function setCell(grid, column, row, alive) {
    grid.cells[wrap(row, grid.rows) * grid.columns + wrap(column, grid.columns)] = alive ? 1 : 0;
}

export function countPopulation(grid) {
    let population = 0;

    for (let i = 0; i < grid.cells.length; i++) {
        population += grid.cells[i];
    }

    return population;
}

/**
 * New grid with a pattern centred on it.
 *
 * @param {string[]} patternRows One string per row, "O" for a live cell and any other character for a dead one.
 */
export function gridFromRows(patternRows, columns, rows) {
    const grid = createGrid(columns, rows);
    const patternWidth = Math.max(...patternRows.map((patternRow) => patternRow.length));
    const offsetColumn = Math.floor((columns - patternWidth) / 2);
    const offsetRow = Math.floor((rows - patternRows.length) / 2);

    patternRows.forEach((patternRow, row) => {
        [...patternRow].forEach((character, column) => {
            if (character === 'O') {
                setCell(grid, offsetColumn + column, offsetRow + row, true);
            }
        });
    });

    return grid;
}

/**
 * @param {() => number} random Returns a number in [0, 1), like Math.random.
 * @param {number} density Expected share of live cells, from 0 to 1.
 */
export function randomGrid(columns, rows, random, density) {
    const grid = createGrid(columns, rows);

    for (let i = 0; i < grid.cells.length; i++) {
        grid.cells[i] = random() < density ? 1 : 0;
    }

    return grid;
}

/**
 * Computes the next generation from a snapshot: returns a new grid and leaves `grid` untouched,
 * so the result does not depend on the order in which cells are visited.
 *
 * @param {ReturnType<typeof parseRule>} rule
 */
export function stepGrid(grid, rule) {
    const { columns, rows, cells } = grid;
    const next = createGrid(columns, rows);

    for (let row = 0; row < rows; row++) {
        const above = ((row - 1 + rows) % rows) * columns;
        const current = row * columns;
        const below = ((row + 1) % rows) * columns;

        for (let column = 0; column < columns; column++) {
            const left = (column - 1 + columns) % columns;
            const right = (column + 1) % columns;
            const neighbours =
                cells[above + left] + cells[above + column] + cells[above + right]
                + cells[current + left] + cells[current + right]
                + cells[below + left] + cells[below + column] + cells[below + right];
            const alive = cells[current + column] === 1;

            next.cells[current + column] = (alive ? rule.survival[neighbours] : rule.birth[neighbours]) ? 1 : 0;
        }
    }

    return next;
}

/**
 * Cells on the straight line between two cells, both included: a fast pointer stroke skips cells
 * between two events, this fills the gap.
 *
 * @returns {{ column: number, row: number }[]}
 */
export function cellsOnLine(from, to) {
    const steps = Math.max(Math.abs(to.column - from.column), Math.abs(to.row - from.row));
    const cells = [];

    for (let i = 0; i <= steps; i++) {
        const progress = steps === 0 ? 0 : i / steps;

        cells.push({
            column: Math.round(from.column + (to.column - from.column) * progress),
            row: Math.round(from.row + (to.row - from.row) * progress),
        });
    }

    return cells;
}
