const TARGET_CELL_SIZE = 10;
// Below 40 columns the Gosper glider gun (36 cells wide) would hit itself through the wrapping edges.
export const MIN_COLUMNS = 40;
// Leaves room for the pulsar (13 rows) and for patterns to move, even on a very low screen.
export const MIN_ROWS = 20;
// Wide screens get a 16:9 grid; narrow ones (phones) a taller 4:3 one, which would otherwise be a thin strip.
const WIDE_GRID_RATIO = 9 / 16;
const NARROW_GRID_RATIO = 3 / 4;
const NARROW_WIDTH = 640;
// Cells smaller than this are drawn without the gap that separates them.
const MIN_CELL_SIZE_WITH_GAP = 5;

/**
 * Number of cells that fits the available space, about TARGET_CELL_SIZE pixels each.
 * When the grid would be taller than `maxHeight`, it gets fewer rows rather than smaller cells.
 *
 * @param {number} width Available width, in CSS pixels.
 * @param {number} maxHeight Maximum height of the grid, in CSS pixels.
 */
export function gridDimensions(width, maxHeight) {
    const columns = Math.max(MIN_COLUMNS, Math.floor(width / TARGET_CELL_SIZE));
    const ratio = width < NARROW_WIDTH ? NARROW_GRID_RATIO : WIDE_GRID_RATIO;
    const cellSize = width / columns;
    const rows = Math.min(Math.round(columns * ratio), Math.floor(maxHeight / cellSize));

    return { columns, rows: Math.max(MIN_ROWS, rows) };
}

/**
 * Cell under a point given in canvas pixels, or null outside the grid.
 *
 * @param {number} width Displayed width of the canvas, in CSS pixels.
 */
export function cellAtPoint(x, y, width, grid) {
    const cellSize = width / grid.columns;
    const column = Math.floor(x / cellSize);
    const row = Math.floor(y / cellSize);

    if (column < 0 || row < 0 || column >= grid.columns || row >= grid.rows) {
        return null;
    }

    return { column, row };
}

/**
 * Draws a grid on a native Canvas 2D appended to `container`. The canvas always fills the container width:
 * the number of cells stays the same and the cell size follows the width.
 *
 * @param {HTMLElement} container
 */
export function createRenderer(container) {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');

    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', container.dataset.canvasLabel ?? 'Game of Life');
    container.append(canvas);

    let colors = null;

    // Read from the site's CSS variables so the grid follows the light and dark themes.
    function readColors() {
        const styles = getComputedStyle(container);

        return {
            background: styles.getPropertyValue('--card').trim() || '#ffffff',
            cell: styles.getPropertyValue('--accent-text').trim() || '#2b6f94',
            gridLine: styles.getPropertyValue('--life-grid-line').trim() || '#e0cda9',
        };
    }

    // Sizes the canvas to the container width, keeping the number of cells: only the cell size changes.
    // Cheap to call every frame, it only touches the canvas when the displayed size changes.
    function fitCanvas(grid) {
        const width = container.clientWidth;
        const height = Math.round((width / grid.columns) * grid.rows);
        const ratio = window.devicePixelRatio || 1;

        if (canvas.style.width === `${width}px` && canvas.style.height === `${height}px` && canvas.width === Math.round(width * ratio)) {
            return;
        }

        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
    }

    return {
        canvas,
        refreshColors() {
            colors = readColors();
        },
        draw(grid) {
            fitCanvas(grid);
            colors ??= readColors();

            // Draw in device pixels so cells stay sharp on high-density screens.
            const cellSize = canvas.width / grid.columns;
            const gap = cellSize >= MIN_CELL_SIZE_WITH_GAP ? 1 : 0;

            context.fillStyle = colors.background;
            context.fillRect(0, 0, canvas.width, canvas.height);

            // Grid lines fill the one-pixel gap left at the right and bottom of each cell, so live cells never cover them.
            // Too small cells have no gap and no lines: the grid would look grey.
            if (gap > 0) {
                context.fillStyle = colors.gridLine;

                for (let column = 1; column < grid.columns; column++) {
                    context.fillRect(Math.round(column * cellSize) - gap, 0, gap, canvas.height);
                }

                for (let row = 1; row < grid.rows; row++) {
                    context.fillRect(0, Math.round(row * cellSize) - gap, canvas.width, gap);
                }
            }

            context.fillStyle = colors.cell;

            for (let row = 0; row < grid.rows; row++) {
                const top = Math.round(row * cellSize);
                const height = Math.round((row + 1) * cellSize) - top - gap;

                for (let column = 0; column < grid.columns; column++) {
                    if (grid.cells[row * grid.columns + column] === 1) {
                        const left = Math.round(column * cellSize);

                        context.fillRect(left, top, Math.round((column + 1) * cellSize) - left - gap, height);
                    }
                }
            }
        },
        cellAtClientPoint(clientX, clientY, grid) {
            const rect = canvas.getBoundingClientRect();

            return cellAtPoint(clientX - rect.left, clientY - rect.top, rect.width, grid);
        },
    };
}
