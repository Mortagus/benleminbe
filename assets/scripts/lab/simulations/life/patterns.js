/**
 * Preset patterns, one string per row: "O" is a live cell, "." a dead one.
 * Keys match the translation keys of the pattern selector.
 */
export const PATTERNS = {
    glider: ['.O.', '..O', 'OOO'],
    lightweight_spaceship: ['.O..O', 'O....', 'O...O', 'OOOO.'],
    pulsar: [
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
    gosper_glider_gun: [
        '........................O...........',
        '......................O.O...........',
        '............OO......OO............OO',
        '...........O...O....OO............OO',
        'OO........O.....O...OO..............',
        'OO........O...O.OO....O.O...........',
        '..........O.....O.......O...........',
        '...........O...O....................',
        '............OO......................',
    ],
    r_pentomino: ['.OO', 'OO.', '.O.'],
};
