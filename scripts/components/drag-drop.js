// Drag-and-Drop & Evidence Upload Module
// Extracted from main.js

import { showNotification } from './notifications.js';

// ── Internal helpers (not exported) ──────────────────────────────

function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
}

function highlight(e) {
    document.getElementById('evidenceUpload').classList.add('dragover');
}

function unhighlight(e) {
    document.getElementById('evidenceUpload').classList.remove('dragover');
}

function handleDrop(e) {
    const dt = e.dataTransfer;
    const files = dt.files;
    handleFiles({ target: { files: files } });
}

function validateFile(file) {
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/avi', 'application/pdf'];
    const maxSize = 10 * 1024 * 1024; // 10MB

    if (!validTypes.includes(file.type)) {
        showNotification('Invalid file type. Please upload images, videos, or PDF documents.', 'error');
        return false;
    }

    if (file.size > maxSize) {
        showNotification('File too large. Please upload files smaller than 10MB.', 'error');
        return false;
    }

    return true;
}

function addEvidenceFile(file) {
    const thumbnailsContainer = document.getElementById('evidenceThumbnails');
    if (!thumbnailsContainer) return;

    const thumbnail = document.createElement('div');
    thumbnail.className = 'evidence-thumbnail';

    const img = document.createElement('img');
    const removeBtn = document.createElement('button');
    removeBtn.className = 'remove-btn';
    removeBtn.innerHTML = '\u00d7';
    removeBtn.onclick = () => removeEvidence(removeBtn);

    if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = function(e) {
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    } else {
        // Create placeholder for non-image files
        img.src = createFilePlaceholder(file.type, file.name);
    }

    thumbnail.appendChild(img);
    thumbnail.appendChild(removeBtn);
    thumbnailsContainer.appendChild(thumbnail);

    showNotification(`Added evidence file: ${file.name}`, 'success');
}

function createFilePlaceholder(type, name) {
    const canvas = document.createElement('canvas');
    canvas.width = 120;
    canvas.height = 120;
    const ctx = canvas.getContext('2d');

    // Background
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(0, 0, 120, 120);

    // Icon
    ctx.fillStyle = '#999';
    ctx.font = '24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('\uD83D\uDCC4', 60, 50);

    // File name
    ctx.font = '12px Arial';
    ctx.fillText(name.substring(0, 15), 60, 80);

    return canvas.toDataURL();
}

// ── Public API (exported) ────────────────────────────────────────

export function setupDragAndDrop() {
    const uploadArea = document.getElementById('evidenceUpload');
    const fileInput = document.getElementById('fileInput');

    if (!uploadArea || !fileInput) return;

    // Prevent default drag behaviors
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, preventDefaults, false);
        document.body.addEventListener(eventName, preventDefaults, false);
    });

    // Highlight drop area when item is dragged over it
    ['dragenter', 'dragover'].forEach(eventName => {
        uploadArea.addEventListener(eventName, highlight, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, unhighlight, false);
    });

    // Handle dropped files
    uploadArea.addEventListener('drop', handleDrop, false);

    // Handle file input change
    fileInput.addEventListener('change', handleFiles, false);
}

export function handleFiles(e) {
    const files = e.target.files;
    Array.from(files).forEach(file => {
        if (validateFile(file)) {
            addEvidenceFile(file);
        }
    });
}

export function removeEvidence(button) {
    button.parentElement.remove();
    showNotification('Evidence file removed', 'info');
}

// Camera and Gallery Functions
export function openCamera() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.capture = 'environment';
    input.onchange = function(e) {
        if (e.target.files.length > 0) {
            handleFiles(e);
        }
    };
    input.click();
}

export function openGallery() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*,video/*';
    input.multiple = true;
    input.onchange = function(e) {
        if (e.target.files.length > 0) {
            handleFiles(e);
        }
    };
    input.click();
}
