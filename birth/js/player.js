(function() {
    async function speakWithFallback(text, lang, fallbackText, fallbackLang = 'en') {
        if (!window.speechSynthesis) {
            alert('Ваш браузер не поддерживает синтез речи.');
            return;
        }
        window.speechSynthesis.cancel();
        const attemptSpeak = (txt, lng) => {
            return new Promise((resolve, reject) => {
                const utterance = new SpeechSynthesisUtterance(txt);
                utterance.lang = lng;
                utterance.rate = 0.9;
                utterance.volume = 1;
                utterance.onend = () => resolve();
                utterance.onerror = (e) => reject(e);
                window.speechSynthesis.speak(utterance);
            });
        };
        try {
            console.log(`🔊 Пробую: "${text}" (${lang})`);
            await attemptSpeak(text, lang);
        } catch (primaryError) {
            console.warn(`⚠️ Ошибка "${text}" (${lang}):`, primaryError);
            if (fallbackText) {
                try {
                    console.log(`🔄 Fallback: "${fallbackText}" (${fallbackLang})`);
                    await attemptSpeak(fallbackText, fallbackLang);
                } catch (fallbackError) {
                    console.error('❌ Fallback ошибка:', fallbackError);
                    alert(`Не удалось произнести "${text}".`);
                }
            } else {
                alert(`Не удалось произнести "${text}".`);
            }
        }
    }

    function init(buttons) {
        buttons.forEach(btn => {
            btn.removeEventListener('click', btn._audioHandler);
            const handler = (e) => {
                e.stopPropagation();
                const text = btn.dataset.text;
                const lang = btn.dataset.lang || 'en';
                const fallbackText = btn.dataset.fallback;
                const fallbackLang = btn.dataset.fallbackLang || 'en';
                speakWithFallback(text, lang, fallbackText, fallbackLang);
            };
            btn._audioHandler = handler;
            btn.addEventListener('click', handler);
        });
    }

    window.AudioPlayer = { init };

    const stopBtn = document.getElementById('globalStopBtn');
    if (stopBtn) {
        stopBtn.addEventListener('click', () => {
            if (window.speechSynthesis) {
                window.speechSynthesis.cancel();
                console.log('⏹️ Речь остановлена.');
            }
        });
    }
})();