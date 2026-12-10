import { RULES, cellsOnLine, countPopulation, createGrid, getCell, gridFromRows, parseRule, randomGrid, setCell, stepGrid } from './automaton.js';
import { PATTERNS } from './patterns.js';
import { createRenderer, gridDimensions } from './renderer.js';

const RANDOM_DENSITY = 0.25;
const THEME_REFRESH_FRAMES = 30;
// Same maximum height as the 2D boids canvas.
const MAX_CANVAS_HEIGHT = 520;
// Height kept for the sticky header, the hint and the button row below the canvas.
const CONTROLS_ROOM = 240;

const root = document.querySelector('[data-life-simulation]');

if (root) {
    const container = root.querySelector('[data-life-canvas]');
    const toggleButton = root.querySelector('[data-life-toggle]');
    const stepButton = root.querySelector('[data-life-step]');
    const randomButton = root.querySelector('[data-life-random]');
    const clearButton = root.querySelector('[data-life-clear]');
    const patternSelect = root.querySelector('[data-life-pattern]');
    const ruleSelect = root.querySelector('[data-life-rule]');
    const speedInput = root.querySelector('[data-life-speed]');
    const speedOutput = root.querySelector('[data-life-speed-output]');
    const generationOutput = root.querySelector('[data-life-generation]');
    const populationOutput = root.querySelector('[data-life-population]');

    const renderer = createRenderer(container);
    const state = {
        grid: null,
        rule: parseRule(RULES.conway),
        generation: 0,
        paused: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        generationsPerSecond: Number(speedInput.value),
    };

    // The cell count is computed from the available space each time a new grid starts; a later resize only scales the cells.
    // The height leaves room under the sticky header for the hint and the buttons, so a laptop screen shows them with the grid.
    const newDimensions = () => gridDimensions(container.clientWidth, Math.min(MAX_CANVAS_HEIGHT, window.innerHeight - CONTROLS_ROOM));

    const updateCounters = () => {
        generationOutput.textContent = String(state.generation);
        populationOutput.textContent = String(countPopulation(state.grid));
    };

    const startGrid = (grid) => {
        state.grid = grid;
        state.generation = 0;
        updateCounters();
    };

    const advance = () => {
        state.grid = stepGrid(state.grid, state.rule);
        state.generation += 1;
        updateCounters();
    };

    const syncToggleLabel = () => {
        toggleButton.textContent = state.paused ? toggleButton.dataset.labelResume : toggleButton.dataset.labelPause;
        toggleButton.setAttribute('aria-pressed', String(state.paused));
    };

    toggleButton.addEventListener('click', () => {
        state.paused = !state.paused;
        syncToggleLabel();
    });

    stepButton.addEventListener('click', advance);

    randomButton.addEventListener('click', () => {
        const { columns, rows } = newDimensions();

        startGrid(randomGrid(columns, rows, Math.random, RANDOM_DENSITY));
    });

    clearButton.addEventListener('click', () => {
        const { columns, rows } = newDimensions();

        startGrid(createGrid(columns, rows));
    });

    // The pattern is placed on a cleared grid, then the selector goes back to its prompt so the same pattern can be chosen again.
    patternSelect.addEventListener('change', () => {
        const pattern = PATTERNS[patternSelect.value];

        if (pattern) {
            const { columns, rows } = newDimensions();

            startGrid(gridFromRows(pattern, columns, rows));
        }

        patternSelect.value = '';
    });

    ruleSelect.addEventListener('change', () => {
        state.rule = parseRule(ruleSelect.value);
    });

    const applySpeed = () => {
        state.generationsPerSecond = Number(speedInput.value);
        speedOutput.textContent = speedInput.value + (speedOutput.dataset.unit ?? '');
    };

    // Lets the stylesheet draw a tick at the default speed, as a fraction of the slider range.
    speedInput
        .closest('.boids-slider')
        .style.setProperty('--default-ratio', (Number(speedInput.value) - Number(speedInput.min)) / (Number(speedInput.max) - Number(speedInput.min)));
    speedInput.addEventListener('input', applySpeed);

    // Drawing: the first cell touched decides whether the whole stroke draws or erases.
    let stroke = null;

    const paintTo = (event) => {
        const cell = renderer.cellAtClientPoint(event.clientX, event.clientY, state.grid);

        if (!cell) {
            return;
        }

        cellsOnLine(stroke.last ?? cell, cell).forEach(({ column, row }) => setCell(state.grid, column, row, stroke.alive));
        stroke.last = cell;
        updateCounters();
    };

    renderer.canvas.addEventListener('pointerdown', (event) => {
        if (event.button !== 0) {
            return;
        }

        const cell = renderer.cellAtClientPoint(event.clientX, event.clientY, state.grid);

        if (!cell) {
            return;
        }

        stroke = { alive: !getCell(state.grid, cell.column, cell.row), last: null };
        renderer.canvas.setPointerCapture(event.pointerId);
        paintTo(event);
    });

    renderer.canvas.addEventListener('pointermove', (event) => {
        if (stroke) {
            paintTo(event);
        }
    });

    const endStroke = () => {
        stroke = null;
    };

    renderer.canvas.addEventListener('pointerup', endStroke);
    renderer.canvas.addEventListener('pointercancel', endStroke);

    // One loop draws every frame (so resizes and theme changes show even when paused) and advances
    // the automaton at the chosen speed. The automaton holds still while a stroke is being drawn.
    let frame = 0;
    let lastTime = null;
    let pendingTime = 0;

    const loop = (time) => {
        frame += 1;

        if (frame % THEME_REFRESH_FRAMES === 0) {
            renderer.refreshColors();
        }

        if (lastTime !== null && !state.paused && !stroke) {
            const interval = 1000 / state.generationsPerSecond;

            // Capped at one interval: at most one generation per frame, so no state is skipped without being drawn.
            pendingTime = Math.min(pendingTime + time - lastTime, interval);

            if (pendingTime >= interval) {
                pendingTime -= interval;
                advance();
            }
        }

        lastTime = time;
        renderer.draw(state.grid);
        window.requestAnimationFrame(loop);
    };

    const { columns, rows } = newDimensions();

    startGrid(randomGrid(columns, rows, Math.random, RANDOM_DENSITY));
    applySpeed();
    syncToggleLabel();
    window.requestAnimationFrame(loop);
}
