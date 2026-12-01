// ============================================================
// UI.JS - FUNGSI UI (Notification, Loading)
// ============================================================

// ============================================================
// NOTIFIKASI
// ============================================================

function showNotification(message, type = 'info') {
    let notif = document.querySelector('.notification');
    if (!notif) {
        notif = document.createElement('div');
        notif.className = 'notification';
        document.body.appendChild(notif);
    }

    const colors = {
        success: '#4A90E2',
        error:   '#ef4444',
        info:    '#60a5fa',
        warning: '#f59e0b'
    };

    notif.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${colors[type] || colors.info};
        color: #fff;
        padding: 12px 24px;
        border-radius: 12px;
        font-weight: 500;
        box-shadow: 0 4px 20px rgba(0,0,0,0.2);
        z-index: 99999;
        max-width: 400px;
        transform: translateX(120%);
        transition: transform 0.3s ease;
    `;
    notif.textContent = message;

    setTimeout(() => notif.style.transform = 'translateX(0)', 100);
    setTimeout(() => notif.style.transform = 'translateX(120%)', 3000);
}

// ============================================================
// LOADING
// ============================================================

function showLoading() {
    const card = document.querySelector('.weather-card');
    if (card) card.classList.add('loading');
}

function hideLoading() {
    const card = document.querySelector('.weather-card');
    if (card) card.classList.remove('loading');
}

// ============================================================
// EKSPOR KE GLOBAL
// ============================================================

window.showNotification = showNotification;
window.showLoading = showLoading;
window.hideLoading = hideLoading;

console.log('✅ ui.js loaded');