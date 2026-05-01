(function() {
    const THEMES = ['dawn', 'day', 'sunset', 'night'];
    const NAMES = { dawn: 'Рассвет', day: 'День', sunset: 'Закат', night: 'Ночь' };
    
    function setTheme(themeName) {
        document.body.className = ''; 
        document.body.classList.add(`theme-${themeName}`);
        localStorage.setItem('anthropos-theme', themeName);
        updateActiveButton(themeName);
    }

    function updateActiveButton(activeTheme) {
        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.theme === activeTheme);
        });
    }

    function createSwitcher(container) {
        if (!container) return;
        container.innerHTML = '';
        const wrapper = document.createElement('div');
        wrapper.className = 'theme-switcher';
        THEMES.forEach(theme => {
            const btn = document.createElement('button');
            btn.className = 'theme-btn';
            btn.dataset.theme = theme;
            btn.textContent = NAMES[theme];
            btn.addEventListener('click', () => setTheme(theme));
            wrapper.appendChild(btn);
        });
        container.appendChild(wrapper);
        const saved = localStorage.getItem('anthropos-theme') || 'day';
        setTheme(saved);
    }

    // Инициализация при загрузке
    const container = document.getElementById('themeSwitcherContainer');
    if (container) createSwitcher(container);
    window.ThemeManager = { setTheme, createSwitcher };
})();