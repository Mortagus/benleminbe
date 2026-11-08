import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { EncounterState } from '../../../../assets/scripts/lab/dnd/encounter-state.js';
import {
    createDocumentDouble,
    createTurnOrderTemplate,
    TestElement,
} from './dom-test-helpers.js';

describe('turn order rendering', () => {
    beforeEach(() => {
        vi.resetModules();
        globalThis.document = createDocumentDouble({
            turnOrderItemTemplate: createTurnOrderTemplate(),
        });
    });

    afterEach(() => {
        delete globalThis.document;
        delete globalThis.window;
    });

    test('shows the placeholder when the round order is empty', async () => {
        const { renderRoundOrder } = await import('../../../../assets/scripts/lab/dnd/turn-order.js');
        const turnOrderList = new TestElement('ol');
        const turnOrderPlaceholder = new TestElement('div');

        renderRoundOrder(turnOrderList, turnOrderPlaceholder, [], {});

        expect(turnOrderPlaceholder.hidden).toBe(false);
        expect(turnOrderList.hidden).toBe(true);
        expect(turnOrderList.children).toHaveLength(0);
    });

    test('renders turns and toggles a turn from click and keyboard', async () => {
        const { renderRoundOrder } = await import('../../../../assets/scripts/lab/dnd/turn-order.js');
        const turnOrderList = new TestElement('ol');
        const turnOrderPlaceholder = new TestElement('div');
        const onToggleTurnDone = vi.fn();

        renderRoundOrder(
            turnOrderList,
            turnOrderPlaceholder,
            [
                createTurn({
                    id: 'player-1',
                    name: 'Lia',
                    initiative: 14,
                }),
            ],
            {
                onToggleTurnDone,
            },
        );

        const item = turnOrderList.children[0];

        expect(turnOrderPlaceholder.hidden).toBe(true);
        expect(turnOrderList.hidden).toBe(false);
        expect(item.classList.contains('turn-order-item--active')).toBe(true);
        expect(item.querySelector('.turn-order-item__name').textContent).toBe('Lia');
        expect(item.querySelector('.turn-order-item__initiative').textContent).toBe('Init. 14');

        item.dispatchEvent({ type: 'click' });
        item.dispatchEvent({
            type: 'keydown',
            key: 'Enter',
            preventDefault: vi.fn(),
        });

        expect(onToggleTurnDone).toHaveBeenCalledTimes(2);
        expect(onToggleTurnDone).toHaveBeenNthCalledWith(1, 'player-1');
        expect(onToggleTurnDone).toHaveBeenNthCalledWith(2, 'player-1');
    });

    test('renders side classes and legendary markers', async () => {
        const { renderRoundOrder } = await import('../../../../assets/scripts/lab/dnd/turn-order.js');
        const turnOrderList = new TestElement('ol');
        const turnOrderPlaceholder = new TestElement('div');

        renderRoundOrder(
            turnOrderList,
            turnOrderPlaceholder,
            [
                createTurn({
                    id: 'ally-1',
                    name: 'Lia',
                    side: 'ally',
                    initiative: 14,
                }),
                createTurn({
                    id: 'boss-1',
                    type: 'monster',
                    name: 'Dragon',
                    side: 'hostile',
                    isLegendary: true,
                    initiative: 20,
                }),
            ],
            {},
        );

        const allyItem = turnOrderList.children[0];
        const bossItem = turnOrderList.children[1];

        expect(allyItem.classList.contains('turn-order-item--side-ally')).toBe(true);
        expect(allyItem.querySelector('.turn-order-item__legendary-badge').hidden).toBe(true);
        expect(bossItem.classList.contains('turn-order-item--legendary')).toBe(true);
        expect(bossItem.classList.contains('turn-order-item--side-hostile')).toBe(true);
        expect(bossItem.querySelector('.turn-order-item__legendary-badge').hidden).toBe(false);
        expect(bossItem.querySelector('.turn-order-item__legendary-badge').textContent).toBe('Boss');
    });

    test('moves turns through the rendered next button', async () => {
        const { renderRoundOrder } = await import('../../../../assets/scripts/lab/dnd/turn-order.js');
        const turnOrderList = new TestElement('ol');
        const turnOrderPlaceholder = new TestElement('div');
        const onMoveTurn = vi.fn();
        const onAnnounce = vi.fn();

        renderRoundOrder(
            turnOrderList,
            turnOrderPlaceholder,
            [
                createTurn({ id: 'player-1', name: 'Lia', initiative: 14 }),
                createTurn({ id: 'player-2', name: 'Borin', initiative: 9 }),
            ],
            {
                onMoveTurn,
                onAnnounce,
            },
        );

        turnOrderList.children[0]
            .querySelector('[data-turn-move="next"]')
            .dispatchEvent({ type: 'click' });

        expect(onMoveTurn).toHaveBeenCalledWith('player-1', 'player-2', 'after');
        expect(onAnnounce).toHaveBeenCalledWith('Lia déplacé après Borin.');
    });

    test('moves turns through keyboard arrows', async () => {
        const { renderRoundOrder } = await import('../../../../assets/scripts/lab/dnd/turn-order.js');
        const turnOrderList = new TestElement('ol');
        const turnOrderPlaceholder = new TestElement('div');
        const onMoveTurn = vi.fn();
        const onAnnounce = vi.fn();

        renderRoundOrder(
            turnOrderList,
            turnOrderPlaceholder,
            [
                createTurn({ id: 'player-1', name: 'Lia', initiative: 14 }),
                createTurn({ id: 'player-2', name: 'Borin', initiative: 9 }),
            ],
            {
                onMoveTurn,
                onAnnounce,
            },
        );

        turnOrderList.children[0].dispatchEvent({
            type: 'keydown',
            key: 'ArrowRight',
            preventDefault: vi.fn(),
        });

        expect(onMoveTurn).toHaveBeenCalledWith('player-1', 'player-2', 'after');
        expect(onAnnounce).toHaveBeenCalledWith('Lia déplacé après Borin.');
    });

    test('moves turns through drag and drop', async () => {
        const { renderRoundOrder } = await import('../../../../assets/scripts/lab/dnd/turn-order.js');
        const turnOrderList = new TestElement('ol');
        const turnOrderPlaceholder = new TestElement('div');
        const onMoveTurn = vi.fn();

        renderRoundOrder(
            turnOrderList,
            turnOrderPlaceholder,
            [
                createTurn({ id: 'player-1', name: 'Lia', initiative: 14 }),
                createTurn({ id: 'player-2', name: 'Borin', initiative: 9 }),
            ],
            {
                onMoveTurn,
            },
        );

        turnOrderList.children[0].dispatchEvent({ type: 'dragstart' });
        turnOrderList.children[1].dispatchEvent({ type: 'drop' });

        expect(onMoveTurn).toHaveBeenCalledWith('player-1', 'player-2', 'after');
    });

    test('starts the panel and reports generate requests', async () => {
        const encounter = new EncounterState();
        const onGenerateTurnOrder = vi.fn();

        globalThis.document = createTurnOrderDocument();

        const { TurnOrderPanel } = await import('../../../../assets/scripts/lab/dnd/turn-order.js');
        const panel = new TurnOrderPanel(encounter, {
            onGenerateTurnOrder,
        });
        panel.start();

        expect(panel).toBeInstanceOf(TurnOrderPanel);

        globalThis.document
            .getElementById('generateTurnOrder')
            .dispatchEvent({ type: 'click' });

        expect(onGenerateTurnOrder).toHaveBeenCalledOnce();
    });

    test('renders combat controls and reports explicit combat commands', async () => {
        const encounter = new EncounterState();
        encounter.turnOrder = [
            createTurn({
                id: 'player-1',
                name: 'Lia',
                initiative: 18,
            }),
            createTurn({
                id: 'player-2',
                name: 'Borin',
                initiative: 12,
            }),
        ];
        encounter.currentRound = 3;

        const onAdvanceTurn = vi.fn();
        const onStartNewRound = vi.fn();
        const onResetTurnProgress = vi.fn();
        const onResetEncounter = vi.fn();

        globalThis.document = createTurnOrderDocument();

        const { TurnOrderPanel } = await import('../../../../assets/scripts/lab/dnd/turn-order.js');
        const panel = new TurnOrderPanel(encounter, {
            onAdvanceTurn,
            onStartNewRound,
            onResetTurnProgress,
            onResetEncounter,
        });
        panel.start();
        panel.refresh();

        expect(globalThis.document.getElementById('combatRoundStatus').textContent).toBe('Round 3');
        expect(globalThis.document.getElementById('combatTurnStatus').textContent)
            .toBe('Acteur actif : Lia');
        expect(globalThis.document.getElementById('combatNextTurn').disabled).toBe(false);
        expect(globalThis.document.getElementById('combatStartNewRound').disabled).toBe(false);
        expect(globalThis.document.getElementById('combatResetTurnProgress').disabled).toBe(false);
        expect(globalThis.document.getElementById('resetEncounter').disabled).toBe(false);

        globalThis.document.getElementById('combatNextTurn').dispatchEvent({ type: 'click' });
        globalThis.document.getElementById('combatStartNewRound').dispatchEvent({ type: 'click' });
        globalThis.document.getElementById('combatResetTurnProgress').dispatchEvent({ type: 'click' });
        globalThis.document.getElementById('resetEncounter').dispatchEvent({ type: 'click' });

        expect(onAdvanceTurn).toHaveBeenCalledOnce();
        expect(onStartNewRound).toHaveBeenCalledOnce();
        expect(onResetTurnProgress).toHaveBeenCalledOnce();
        expect(onResetEncounter).toHaveBeenCalledOnce();
    });

    test('renders combat states and opens the condition editor without toggling the turn', async () => {
        const encounter = new EncounterState();
        encounter.turnOrder = [
            createTurn({
                id: 'player-1',
                name: 'Lia',
                initiative: 18,
                currentHitPoints: 13,
                conditions: [
                    {
                        id: 'condition-1',
                        slug: 'poisoned',
                        label: 'Empoisonné',
                        remainingRounds: 2,
                        level: null,
                        note: 'Toxine',
                    },
                ],
                combatStatus: 'dead',
            }),
        ];

        const onToggleTurnDone = vi.fn();

        globalThis.document = createTurnOrderDocument();

        const { TurnOrderPanel } = await import('../../../../assets/scripts/lab/dnd/turn-order.js');
        const panel = new TurnOrderPanel(encounter, {
            onToggleTurnDone,
        });
        panel.start();
        panel.refresh();

        let turnItem = globalThis.document.getElementById('turnOrderList').children[0];
        const summaryBadges = turnItem.querySelector('.turn-order-item__state-summary').children;
        const conditionsToggle = turnItem.querySelector('[data-turn-conditions-toggle]');

        expect(summaryBadges).toHaveLength(2);
        expect(summaryBadges[0].textContent).toBe('Mort');
        expect(summaryBadges[1].textContent).toBe('Empoisonné · 2r');
        expect(conditionsToggle.textContent).toBe('Conditions (2)');

        conditionsToggle.dispatchEvent({ type: 'click' });

        turnItem = globalThis.document.getElementById('turnOrderList').children[0];
        const openedConditionsToggle = turnItem.querySelector('[data-turn-conditions-toggle]');
        const conditionsPanel = turnItem.querySelector('[data-turn-conditions-panel]');

        expect(onToggleTurnDone).not.toHaveBeenCalled();
        expect(conditionsPanel.hidden).toBe(false);
        expect(openedConditionsToggle.getAttribute('aria-expanded')).toBe('true');
        expect(turnItem.querySelector('[data-turn-condition-select]').children).toHaveLength(14);
        expect(turnItem.querySelector('[data-turn-conditions-list]').children).toHaveLength(1);
    });

    test('applies condition changes and status changes without toggling the turn', async () => {
        const encounter = new EncounterState();
        encounter.turnOrder = [
            createTurn({
                id: 'player-1',
                name: 'Lia',
                initiative: 18,
                currentHitPoints: 13,
                conditions: [
                    {
                        id: 'condition-1',
                        slug: 'poisoned',
                        label: 'Empoisonné',
                        remainingRounds: 2,
                        level: null,
                        note: '',
                    },
                ],
                combatStatus: 'normal',
            }),
        ];

        const onToggleTurnDone = vi.fn();
        const onAddCondition = vi.fn(() => ({
            ok: true,
            message: 'Lia : Empoisonné · 2r ajouté.',
        }));
        const onRemoveCondition = vi.fn(() => ({
            ok: true,
            message: 'Lia : Empoisonné · 2r retiré.',
        }));
        const onSetCombatStatus = vi.fn(() => ({
            ok: true,
            message: 'Lia : Mort.',
        }));

        globalThis.document = createTurnOrderDocument();

        const { TurnOrderPanel } = await import('../../../../assets/scripts/lab/dnd/turn-order.js');
        const panel = new TurnOrderPanel(encounter, {
            onToggleTurnDone,
            onAddCondition,
            onRemoveCondition,
            onSetCombatStatus,
        });
        panel.start();
        panel.refresh();

        let turnItem = globalThis.document.getElementById('turnOrderList').children[0];
        const conditionsToggle = turnItem.querySelector('[data-turn-conditions-toggle]');

        conditionsToggle.dispatchEvent({ type: 'click' });

        turnItem = globalThis.document.getElementById('turnOrderList').children[0];
        const conditionSelect = turnItem.querySelector('[data-turn-condition-select]');
        const durationInput = turnItem.querySelector('[data-turn-condition-rounds]');
        const noteInput = turnItem.querySelector('[data-turn-condition-note]');
        const addButton = turnItem.querySelector('[data-turn-condition-add]');
        const statusSelect = turnItem.querySelector('[data-turn-combat-status-select]');
        const removeButton = turnItem.querySelector('[data-turn-condition-remove]');

        conditionSelect.value = 'poisoned';
        durationInput.value = '';
        noteInput.value = 'Toxine';
        addButton.dispatchEvent({ type: 'click' });

        statusSelect.value = 'dead';
        statusSelect.dispatchEvent({ type: 'change' });
        removeButton.dispatchEvent({ type: 'click' });

        expect(onToggleTurnDone).not.toHaveBeenCalled();
        expect(onAddCondition).toHaveBeenCalledWith('player-1', {
            slug: 'poisoned',
            label: 'Empoisonné',
            remainingRounds: null,
            level: null,
            note: 'Toxine',
        });
        expect(onRemoveCondition).toHaveBeenCalledWith('player-1', 'condition-1');
        expect(onSetCombatStatus).toHaveBeenCalledWith('player-1', 'dead');
        expect(durationInput.value).toBe('');
        expect(noteInput.value).toBe('');
        expect(turnItem.querySelector('[data-turn-conditions-feedback]').hidden).toBe(true);
    });

    test('renders marker toggles and applies them without toggling the turn', async () => {
        const encounter = new EncounterState();
        encounter.turnOrder = [
            createTurn({
                id: 'player-1',
                name: 'Lia',
                initiative: 18,
                markers: { concentration: true, advantage: true },
            }),
        ];

        const onToggleTurnDone = vi.fn();
        const onToggleMarker = vi.fn(() => ({
            ok: true,
            message: 'Lia : Inspiration activé.',
        }));

        globalThis.document = createTurnOrderDocument();

        const { TurnOrderPanel } = await import('../../../../assets/scripts/lab/dnd/turn-order.js');
        const panel = new TurnOrderPanel(encounter, { onToggleTurnDone, onToggleMarker });
        panel.start();
        panel.refresh();

        const turnItem = globalThis.document.getElementById('turnOrderList').children[0];
        const buttons = turnItem.querySelectorAll('[data-turn-marker]');
        const byId = id => buttons.find(button => button.dataset.turnMarker === id);

        expect(buttons.map(button => button.dataset.turnMarker)).toEqual([
            'concentration',
            'reactionUsed',
            'inspiration',
            'advantage',
            'disadvantage',
        ]);
        expect(byId('concentration').getAttribute('aria-pressed')).toBe('true');
        expect(byId('concentration').classList.contains('turn-order-item__marker--active')).toBe(true);
        expect(byId('advantage').getAttribute('aria-pressed')).toBe('true');
        expect(byId('reactionUsed').getAttribute('aria-pressed')).toBe('false');
        expect(byId('reactionUsed').classList.contains('turn-order-item__marker--active')).toBe(false);
        expect(byId('inspiration').getAttribute('aria-label')).toBe('Inspiration : Lia');

        byId('inspiration').dispatchEvent({ type: 'click' });
        await new Promise(resolve => globalThis.setTimeout(resolve, 0));

        expect(onToggleMarker).toHaveBeenCalledWith('player-1', 'inspiration');
        expect(onToggleTurnDone).not.toHaveBeenCalled();
        expect(globalThis.document.getElementById('turnOrderLiveRegion').textContent)
            .toBe('Lia : Inspiration activé.');
    });

    test('renders quick hit points controls and applies them without toggling the turn', async () => {
        const encounter = new EncounterState();
        encounter.turnOrder = [
            createTurn({
                id: 'player-1',
                name: 'Lia',
                initiative: 18,
            }),
        ];

        const onToggleTurnDone = vi.fn();
        const onApplyHitPointsChange = vi.fn(() => ({
            ok: true,
            message: 'Lia : PV définis à 12 / 20.',
        }));

        globalThis.document = createTurnOrderDocument();

        const { TurnOrderPanel } = await import('../../../../assets/scripts/lab/dnd/turn-order.js');
        const panel = new TurnOrderPanel(encounter, {
            onToggleTurnDone,
            onApplyHitPointsChange,
        });
        panel.start();
        panel.refresh();

        const turnItem = globalThis.document.getElementById('turnOrderList').children[0];
        const hitPointsInput = turnItem.querySelector('[data-turn-hit-points-input]');
        const hitPointsButton = turnItem.querySelector('[data-turn-hit-points-apply]');

        hitPointsInput.dispatchEvent({ type: 'click' });
        hitPointsInput.value = '12';
        hitPointsButton.dispatchEvent({ type: 'click' });
        hitPointsInput.value = '12';
        hitPointsInput.dispatchEvent({
            type: 'keydown',
            key: 'Enter',
            preventDefault: vi.fn(),
        });

        expect(onToggleTurnDone).not.toHaveBeenCalled();
        expect(onApplyHitPointsChange).toHaveBeenCalledTimes(2);
        expect(onApplyHitPointsChange).toHaveBeenNthCalledWith(1, 'player-1', '12');
        expect(onApplyHitPointsChange).toHaveBeenNthCalledWith(2, 'player-1', '12');
    });

    test('shows a discreet feedback message when the quick hit points input is invalid', async () => {
        const encounter = new EncounterState();
        encounter.turnOrder = [
            createTurn({
                id: 'player-1',
                name: 'Lia',
                initiative: 18,
            }),
        ];

        const onApplyHitPointsChange = vi.fn(() => ({
            ok: false,
            message: 'Saisie invalide pour Lia. Utilise -N, +N ou N.',
        }));

        globalThis.document = createTurnOrderDocument();

        const { TurnOrderPanel } = await import('../../../../assets/scripts/lab/dnd/turn-order.js');
        const panel = new TurnOrderPanel(encounter, {
            onApplyHitPointsChange,
        });
        panel.start();
        panel.refresh();

        const turnItem = globalThis.document.getElementById('turnOrderList').children[0];
        const hitPointsInput = turnItem.querySelector('[data-turn-hit-points-input]');
        const hitPointsButton = turnItem.querySelector('[data-turn-hit-points-apply]');
        const feedback = turnItem.querySelector('[data-turn-hit-points-feedback]');

        hitPointsInput.value = 'abc';
        hitPointsButton.dispatchEvent({ type: 'click' });

        expect(onApplyHitPointsChange).toHaveBeenCalledOnce();
        expect(feedback.hidden).toBe(false);
        expect(feedback.textContent).toBe('Saisie invalide pour Lia. Utilise -N, +N ou N.');
        expect(hitPointsInput.classList.contains('dnd-field--invalid')).toBe(true);
        expect(hitPointsInput.getAttribute('aria-invalid')).toBe('true');
    });

    test('disables the next turn command when the round is complete', async () => {
        const encounter = new EncounterState();
        encounter.turnOrder = [
            createTurn({
                id: 'player-1',
                name: 'Lia',
                initiative: 18,
                done: true,
            }),
            createTurn({
                id: 'player-2',
                name: 'Borin',
                initiative: 12,
                done: true,
            }),
        ];
        encounter.currentRound = 2;

        globalThis.document = createTurnOrderDocument();

        const { TurnOrderPanel } = await import('../../../../assets/scripts/lab/dnd/turn-order.js');
        const panel = new TurnOrderPanel(encounter);
        panel.start();
        panel.refresh();

        expect(globalThis.document.getElementById('combatTurnStatus').textContent)
            .toBe('Round terminé. Cliquer sur Nouveau round pour repartir.');
        expect(globalThis.document.getElementById('combatNextTurn').disabled).toBe(true);
        expect(globalThis.document.getElementById('combatStartNewRound').disabled).toBe(false);
        expect(globalThis.document.getElementById('combatResetTurnProgress').disabled).toBe(false);
    });
});

function createTurn(overrides = {}) {
    return {
        id: 'player',
        actorId: 'player',
        type: 'player',
        name: 'Player',
        armorClass: 14,
        currentHitPoints: 20,
        baseHitPoints: 20,
        initiative: 10,
        roll: 10,
        done: false,
        ...overrides,
    };
}

function createTurnOrderDocument() {
    const generateTurnOrderButton = new TestElement('button');
    const turnOrderPanel = new TestElement('section', ['dnd-panel--turn-order']);
    const turnOrderValidationSummary = new TestElement('div', ['dnd-validation-summary']);
    const keyboardHelpButton = new TestElement('button');
    const keyboardHelp = new TestElement('div');
    const combatRoundStatus = new TestElement('p');
    const combatTurnStatus = new TestElement('p');
    const combatNextTurn = new TestElement('button');
    const combatStartNewRound = new TestElement('button');
    const combatResetTurnProgress = new TestElement('button');
    const resetEncounter = new TestElement('button');
    const turnOrderPlaceholder = new TestElement('div');
    const turnOrderList = new TestElement('ol');
    const turnOrderLiveRegion = new TestElement('div');

    return {
        ...createDocumentDouble({
            generateTurnOrder: generateTurnOrderButton,
            turnOrderValidationSummary,
            toggleTurnOrderKeyboardHelp: keyboardHelpButton,
            turnOrderKeyboardHelp: keyboardHelp,
            combatRoundStatus,
            combatTurnStatus,
            combatNextTurn,
            combatStartNewRound,
            combatResetTurnProgress,
            resetEncounter,
            turnOrderPlaceholder,
            turnOrderList,
            turnOrderLiveRegion,
            turnOrderItemTemplate: createTurnOrderTemplate(),
        }),
        querySelector: selector => selector === '.dnd-panel--turn-order' ? turnOrderPanel : null,
    };
}
