// Generic Modal Utility Module

/**
 * Open a modal by adding the `show` class.
 * Also sets `display: flex` so the overlay is visible even when
 * CSS doesn't already handle the transition.
 * @param {string} modalId - The DOM id of the modal element.
 */
export function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    modal.style.display = 'flex';
    modal.classList.add('show');
}

/**
 * Close a modal by removing the `show` class.
 * @param {string} modalId - The DOM id of the modal element.
 */
export function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    modal.classList.remove('show');
}

/**
 * Wire up common "close" behaviours for a modal:
 *  - Clicking the overlay (outside the modal content) closes it.
 *  - Pressing the Escape key closes it.
 * @param {string} modalId - The DOM id of the modal element.
 */
export function setupModalClose(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    // Close when clicking directly on the overlay (outside content)
    modal.addEventListener('click', function(event) {
        if (event.target.id === modalId) {
            closeModal(modalId);
        }
    });

    // Close on Escape key
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            if (modal.classList.contains('show')) {
                closeModal(modalId);
            }
        }
    });
}
