// Role configuration - shared across all page entry points

export const roleConfig = {
    qa: { role: 'Quality Inspector', userName: 'John Smith', roleKey: 'qa' },
    eg: { role: 'Engineering Manager', userName: 'Alex Smith', roleKey: 'eg' },
    op: { role: 'Operations Manager', userName: 'Sarah Johnson', roleKey: 'op' }
};

export function getRoleFromPage() {
    const pageEl = document.querySelector('[data-role]');
    const roleKey = pageEl ? pageEl.dataset.role : 'qa';
    return { roleKey, config: roleConfig[roleKey] || roleConfig.qa };
}
