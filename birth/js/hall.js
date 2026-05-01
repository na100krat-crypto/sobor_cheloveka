(async function() {
    const urlParams = new URLSearchParams(window.location.search);
    const hallId = urlParams.get('hall') || 'india';

    const metaRes = await fetch('data/cultures.json');
    const cultures = await metaRes.json();
    const cultureMeta = cultures.find(c => c.id === hallId) || cultures[0];
    document.getElementById('cultureTitle').textContent = cultureMeta.name;
    document.getElementById('cultureDesc').textContent = cultureMeta.description;

    const indexPath = `halls/${hallId}/index.json`;
    let traditions = [];
    let traditionIndexData = {};
    try {
        const indexRes = await fetch(indexPath);
        if (!indexRes.ok) throw new Error(`HTTP ${indexRes.status}`);
        traditionIndexData = await indexRes.json();
        traditions = traditionIndexData.traditions || [];
        
        const summaryEl = document.getElementById('cultureSummary');
        if (summaryEl && traditionIndexData.summary) {
            const contentDiv = summaryEl.querySelector('.summary-content');
            contentDiv.textContent = traditionIndexData.summary;
            if (!summaryEl._hasClickListener) {
                summaryEl.addEventListener('click', () => summaryEl.classList.toggle('expanded'));
                summaryEl._hasClickListener = true;
            }
        }
    } catch (e) {
        console.error('Не удалось загрузить index.json. Проверьте файл:', indexPath);
        document.getElementById('hallContent').innerHTML = `<p style="color: red;">Ошибка загрузки данных культуры. Проверьте файл: ${indexPath}</p>`;
        return;
    }

    const contentDiv = document.getElementById('hallContent');
    const aspectOrder = [
        { key: 'conception', title: '💞 Преддверие и Зачатие', id: 'conception' },
        { key: 'gestation', title: '🤰 Вынашивание и Беременность', id: 'gestation' },
        { key: 'birth', title: '🕯️ Роды и Появление на свет', id: 'birth' },
        { key: 'firstDays', title: '👶 Первые дни и Наречение Имени', id: 'firstDays' }
    ];

    const audioEl = document.getElementById('bgAudio');
    const playPauseBtn = document.getElementById('playPauseBtn');
    const stopBtn = document.getElementById('stopAudioBtn');
    const volumeSlider = document.getElementById('volumeSlider');
    const trackNameSpan = document.getElementById('playingTrackName');

    let currentTraditionId = traditions[0]?.id;

    function setAudioSource(tradition) {
        if (!tradition?.audio) {
            audioEl.src = '';
            trackNameSpan.textContent = 'Тишина';
            playPauseBtn.textContent = '▶️';
            return;
        }
        audioEl.src = tradition.audio;
        trackNameSpan.textContent = tradition.name || 'Мелодия';
        audioEl.volume = volumeSlider.value;
    }

    playPauseBtn?.addEventListener('click', () => {
        if (!audioEl.src) return;
        if (audioEl.paused) { audioEl.play(); playPauseBtn.textContent = '⏸️'; }
        else { audioEl.pause(); playPauseBtn.textContent = '▶️'; }
    });
    stopBtn?.addEventListener('click', () => { audioEl.pause(); audioEl.currentTime = 0; playPauseBtn.textContent = '▶️'; });
    volumeSlider?.addEventListener('input', () => { audioEl.volume = volumeSlider.value; });

    async function loadTradition(traditionId) {
        const dataPath = `halls/${hallId}/${traditionId}.json`;
        try {
            const res = await fetch(dataPath);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            renderHall(data);

            const essenceEl = document.getElementById('traditionEssence');
            if (essenceEl) essenceEl.textContent = data.essence || '';

            const originBlock = document.getElementById('traditionOriginStory');
            if (originBlock) {
                const contentDiv = originBlock.querySelector('.summary-content');
                contentDiv.textContent = data.originStory || '';
                if (!originBlock._hasClickListener) {
                    originBlock.addEventListener('click', () => originBlock.classList.toggle('expanded'));
                    originBlock._hasClickListener = true;
                }
            }

            const tradMeta = traditions.find(t => t.id === traditionId);
            setAudioSource(tradMeta);
        } catch (error) {
            console.error(error);
            contentDiv.innerHTML = `<p style="color: red;">Ошибка загрузки "${data.traditionName}". Проверьте файл: ${dataPath}</p>`;
        }
    }

    function renderHall(hallData) {
        let html = '';
        for (let a of aspectOrder) {
            const aspect = hallData.aspects[a.key];
            if (!aspect) continue;
            html += `<section class="aspect-section" id="${a.id}">`;
            html += `<h2 class="aspect-title">${a.title}</h2>`;
            html += `<div class="terms-grid">`;
            aspect.terms.forEach(term => {
                html += `<div class="term-card">`;
                html += `<div class="term-header">`;
                html += `<span>`;
                if (term.icon) html += `<span class="term-icon">${term.icon}</span>`;
                html += `<span class="term-word">${term.word}</span>`;
                if (term.script) html += ` <span class="term-script">${term.script}</span>`;
                if (term.langName) html += ` <span class="term-lang">${term.langName}</span>`;
                html += `</span>`;
                html += `<button class="audio-btn" data-audio data-word="${term.word}" data-lang="${term.ttsLang || 'en'}" data-text="${term.ttsText || term.word}" ${term.ttsFallback ? `data-fallback="${term.ttsFallback}"` : ''}>🔊</button>`;
                html += `</div><div class="term-description">${term.description}</div></div>`;
            });
            html += `</div></section>`;
        }
        contentDiv.innerHTML = html;
        document.querySelectorAll('.term-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (e.target.closest('.audio-btn')) return;
                card.classList.toggle('expanded');
            });
        });
        if (window.AudioPlayer) window.AudioPlayer.init(document.querySelectorAll('[data-audio]'));
    }

    const nav = document.getElementById('aspectNav');
    if (traditions.length) {
        const oldItems = nav.querySelectorAll('.tradition-item');
        oldItems.forEach(el => el.remove());
        const header = document.createElement('li');
        header.className = 'tradition-item';
        header.style.marginTop = '1.8rem';
        header.style.marginBottom = '0.5rem';
        header.style.fontWeight = 'bold';
        header.style.color = 'var(--accent)';
        header.textContent = '🕉️ Традиции';
        nav.appendChild(header);
        traditions.forEach(t => {
            const item = document.createElement('li');
            item.className = 'tradition-item';
            item.style.marginLeft = '0.8rem';
            const link = document.createElement('a');
            link.href = '#';
            link.textContent = t.name;
            link.addEventListener('click', (e) => {
                e.preventDefault();
                currentTraditionId = t.id;
                loadTradition(t.id);
            });
            item.appendChild(link);
            nav.appendChild(item);
        });
        loadTradition(currentTraditionId);
    } else {
        contentDiv.innerHTML = '<p style="color: red;">Не найдено ни одной традиции. Проверьте index.json.</p>';
    }

    if (!document.getElementById('globalStopBtn')) {
        const btn = document.createElement('button');
        btn.id = 'globalStopBtn';
        btn.className = 'global-stop-btn';
        btn.title = 'Остановить речь';
        btn.textContent = '⏹️';
        document.body.appendChild(btn);
        btn.addEventListener('click', () => {
            if (window.speechSynthesis) window.speechSynthesis.cancel();
        });
    }

    const themeContainer = document.getElementById('themeSwitcherContainer');
    if (themeContainer && window.ThemeManager) {
        window.ThemeManager.createSwitcher(themeContainer);
    }
})();