import { showNotification } from '../components/notifications.js';

let currentCommChannel = 'email';
let currentRole = 'qa';

export function sendEmailMessage() {
    const type = document.querySelector('input[name="comm-type"]:checked')?.value || 'email';
    const subject = document.getElementById('comm-subject')?.value?.trim();
    const body = document.getElementById('comm-body')?.value?.trim();
    if (!subject || !body) {
        showNotification('Please enter subject and message before sending.', 'error');
        return;
    }
    if (type === 'email') {
        const email = document.getElementById('comm-email')?.value?.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email || !emailRegex.test(email)) {
            showNotification('Please enter a valid recipient email address.', 'error');
            const emailInput = document.getElementById('comm-email');
            if (emailInput) {
                emailInput.focus();
            }
            return;
        }
    }
    showNotification(`${type === 'email' ? 'Email' : 'Internal message'} sent successfully.`, 'success');
}

export function toggleRecipientInputs() {
    const isEmail = document.getElementById('channel-email')?.checked;
    const emailGroup = document.getElementById('recipient-email-group');
    const internalGroup = document.getElementById('recipient-internal-group');
    const templateGroup = document.getElementById('template-group');
    const subjectEl = document.getElementById('comm-subject');
    const bodyEl = document.getElementById('comm-body');
    const templateEl = document.getElementById('comm-template');
    const newChannel = isEmail ? 'email' : 'internal';

    if (emailGroup && internalGroup) {
        emailGroup.style.display = isEmail ? '' : 'none';
        internalGroup.style.display = isEmail ? 'none' : '';
    }
    if (templateGroup) {
        templateGroup.style.display = isEmail ? '' : 'none';
    }

    if (currentCommChannel !== newChannel) {
        if (subjectEl) subjectEl.value = '';
        if (bodyEl) bodyEl.value = '';
        if (templateEl) {
            templateEl.value = '';
            applyEmailTemplate('');
        }
    }

    currentCommChannel = newChannel;
}

export function getEmailTemplates(role) {
    const templates = {
        'ops-review': {
            subject: 'NCR requires Operations Manager Review',
            body: 'Hello Operations Manager,\n\nPlease review the NCR and advise on operational impact and next steps.\n\nNCR: {{NCR_NUMBER}}\nTarget Date: {{TARGET_DATE}}\n\nThank you,'
        },
        'procurement-review': {
            subject: 'NCR requires Procurement Review',
            body: 'Hello Procurement,\n\nPlease review supplier-related actions for this NCR (returns, replacements, credits).\n\nNCR: {{NCR_NUMBER}}\nSupplier: {{SUPPLIER_NAME}}\n\nThank you,'
        },
        'qa-close': {
            subject: 'Request to Close NCR',
            body: 'Hello Quality Representative,\n\nAll actions have been completed. Please review and close the NCR.\n\nNCR: {{NCR_NUMBER}}\nCompletion Date: {{COMPLETION_DATE}}\n\nThank you,'
        }
    };

    // QA role has an additional template
    if (role === 'qa') {
        templates['eng-review'] = {
            subject: 'NCR requires Engineering Review',
            body: 'Hello Engineering Team,\n\nPlease review the attached NCR for technical assessment and disposition.\n\nNCR: {{NCR_NUMBER}}\nSupplier: {{SUPPLIER_NAME}}\n\nThank you,'
        };
    }

    return templates;
}

export function applyEmailTemplate(value, role) {
    const templates = getEmailTemplates(role);
    const tpl = templates[value];
    const subjectEl = document.getElementById('comm-subject');
    const bodyEl = document.getElementById('comm-body');
    if (!subjectEl || !bodyEl) return;
    if (!tpl) {
        // Clear when no template selected
        subjectEl.value = '';
        bodyEl.value = '';
        return;
    }
    subjectEl.value = tpl.subject;
    bodyEl.value = tpl.body;
}

export function initCommunications(roleKey) {
    currentCommChannel = 'email';
    currentRole = roleKey;
}
