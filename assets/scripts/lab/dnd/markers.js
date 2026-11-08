// Binary combat markers (concentration, reaction used, inspiration, advantage,
// disadvantage). Pure data helpers, no DOM and no rules automation: the GM
// toggles each marker by hand. The only automatic change is the reaction, which
// is restored when a new round starts (see resetRoundMarkers).

const MARKER_CATALOG = [
    { id: 'concentration', label: 'Concentration', shortLabel: 'Conc.' },
    { id: 'reactionUsed', label: 'Réaction utilisée', shortLabel: 'Réac.' },
    { id: 'inspiration', label: 'Inspiration', shortLabel: 'Insp.' },
    { id: 'advantage', label: 'Avantage', shortLabel: 'Av.' },
    { id: 'disadvantage', label: 'Désavantage', shortLabel: 'Dés.' },
];

const MARKER_IDS = new Set(MARKER_CATALOG.map(marker => marker.id));

// Advantage and disadvantage cancel each other out, so only one can be set.
const EXCLUSIVE_MARKERS = {
    advantage: 'disadvantage',
    disadvantage: 'advantage',
};

export function getMarkerCatalog() {
    return MARKER_CATALOG.map(marker => ({ ...marker }));
}

export function isKnownMarker(markerId) {
    return MARKER_IDS.has(markerId);
}

export function getMarkerLabel(markerId) {
    return MARKER_CATALOG.find(marker => marker.id === markerId)?.label ?? '';
}

// Always returns every known marker as a boolean, so older snapshots without
// markers (or with unknown keys) load as "nothing set".
export function normalizeMarkers(markers) {
    const source = markers && typeof markers === 'object' ? markers : {};

    return Object.fromEntries(
        MARKER_CATALOG.map(marker => [marker.id, source[marker.id] === true]),
    );
}

export function toggleMarkerOnActor(actor, markerId) {
    if (!isKnownMarker(markerId)) {
        return null;
    }

    const markers = normalizeMarkers(actor.markers);
    const active = !markers[markerId];

    markers[markerId] = active;

    if (active && EXCLUSIVE_MARKERS[markerId]) {
        markers[EXCLUSIVE_MARKERS[markerId]] = false;
    }

    actor.markers = markers;

    return { markerId, active };
}

// Restores the reaction at the start of a new round. Returns true if it changed.
export function resetRoundMarkers(actor) {
    const markers = normalizeMarkers(actor.markers);
    const hadReactionUsed = markers.reactionUsed;

    markers.reactionUsed = false;
    actor.markers = markers;

    return hadReactionUsed;
}

export function formatMarkerChange(actorName, markerId, active) {
    return `${actorName} : ${getMarkerLabel(markerId)} ${active ? 'activé' : 'retiré'}.`;
}
