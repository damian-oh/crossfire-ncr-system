// Layout Loader - Fetches and injects shared HTML partials
// Eliminates header/nav duplication across all pages

/**
 * Load shared layout components (header and nav) into placeholder elements.
 * @param {Object} config
 * @param {string} config.role - Display role name (e.g., "Quality Inspector")
 * @param {string} config.roleKey - Role key for nav template (qa, eg, op)
 * @param {string} config.userName - Display user name
 * @param {string} config.activePage - Current page filename (e.g., "index.html")
 * @param {string} config.logoPath - Path to logo image
 * @param {string} config.basePath - Relative path to project root (e.g., "../")
 * @returns {Promise<void>}
 */
export async function loadLayout(config) {
    const { role, roleKey, userName, activePage, logoPath, basePath } = config;

    const headerEl = document.getElementById('app-header');
    const navEl = document.getElementById('app-nav');

    const fetches = [];

    if (headerEl) {
        fetches.push(
            fetch(basePath + 'components/header.html')
                .then(r => r.text())
                .then(html => {
                    headerEl.outerHTML = html;
                    const logo = document.getElementById('app-logo');
                    if (logo) logo.src = logoPath;
                    const roleEl = document.getElementById('app-user-role');
                    if (roleEl) roleEl.textContent = role;
                    const nameEl = document.getElementById('app-user-name');
                    if (nameEl) nameEl.textContent = userName;
                })
        );
    }

    if (navEl) {
        fetches.push(
            fetch(basePath + 'components/nav.html')
                .then(r => r.text())
                .then(html => {
                    navEl.outerHTML = html;

                    // Set the role-specific action link label and icon
                    const actionLink = document.getElementById('nav-action-link');
                    const actionLabel = document.getElementById('nav-action-label');
                    const actionIcon = document.getElementById('nav-action-icon');

                    const navConfig = {
                        qa: { label: 'Create NCR', icon: 'fa-plus-circle' },
                        eg: { label: 'Engineering Actions', icon: 'fa-check-circle' },
                        op: { label: 'Operations Actions', icon: 'fa-check-circle' }
                    };

                    const cfg = navConfig[roleKey] || navConfig.qa;
                    if (actionLabel) actionLabel.textContent = cfg.label;
                    if (actionIcon) {
                        actionIcon.className = 'fas ' + cfg.icon;
                        actionIcon.setAttribute('aria-hidden', 'true');
                    }

                    // Set the logout link path
                    const logoutLink = document.getElementById('nav-logout-link');
                    if (logoutLink) logoutLink.href = basePath + 'login.html';

                    // Mark the active page
                    const navLinks = document.querySelectorAll('.nav-link');
                    navLinks.forEach(link => {
                        const href = link.getAttribute('href');
                        if (href === activePage) {
                            link.classList.add('active');
                            link.setAttribute('aria-current', 'page');
                        }
                    });
                })
        );
    }

    await Promise.all(fetches);
}
