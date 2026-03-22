// Login Page Entry Point
import { openModal, closeModal, setupModalClose } from '../components/modal.js';

function showRoleSelection() {
    openModal('roleModal');
}

function closeRoleModal(event) {
    if (event.target.id === 'roleModal') {
        closeModal('roleModal');
    }
}

// Initialize login page
document.addEventListener('DOMContentLoaded', () => {
    // Setup modal close on Escape and click-outside
    setupModalClose('roleModal');

    // Form submit triggers role selection
    const form = document.querySelector('.login-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            showRoleSelection();
        });
    }

    // Sign In button
    const signInBtn = document.querySelector('[data-action="showRoleSelection"]');
    if (signInBtn) {
        signInBtn.addEventListener('click', showRoleSelection);
    }
});
