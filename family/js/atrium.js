(async function() {
    const container = document.getElementById('mandalaContainer');
    if (!container) return;

    try {
        const res = await fetch('data/cultures.json');
        const cultures = await res.json();
        
        container.innerHTML = cultures.map(c => `
            <div class="culture-card" data-id="${c.id}" onclick="location.href='template.html?hall=${c.id}'">
                <div class="culture-icon">${c.icon}</div>
                <div class="culture-name">${c.name}</div>
                <div class="culture-desc">${c.shortDesc}</div>
            </div>
        `).join('');
    } catch (e) {
        container.innerHTML = '<p>Ошибка загрузки культур. Проверьте data/cultures.json</p>';
    }
})();