(() => {
    const reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        reveals.forEach((el) => observer.observe(el));
    } else {
        reveals.forEach((el) => el.classList.add('in'));
    }

    document.getElementById('year').textContent = new Date().getFullYear();

    // The phone mockup counts up like a live session.
    const timer = document.getElementById('timer');
    const down = document.getElementById('down');
    const up = document.getElementById('up');
    let seconds = 12 * 60 + 47;
    let downMb = 48.2;
    let upMb = 6.9;
    const pad = (n) => String(n).padStart(2, '0');
    setInterval(() => {
        seconds += 1;
        downMb += Math.random() * 0.6;
        upMb += Math.random() * 0.08;
        timer.textContent = `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`;
        down.textContent = `${downMb.toFixed(1)} MB`;
        up.textContent = `${upMb.toFixed(1)} MB`;
    }, 1000);
})();

(() => {
    const form = document.getElementById('subscribe-form');
    if (!form) {
        return;
    }
    const status = form.querySelector('.form-status');
    const button = form.querySelector('button[type=submit]');

    const showError = (message) => {
        status.className = 'form-status err';
        status.textContent = message;
    };

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        form.querySelectorAll('.invalid').forEach((el) => el.classList.remove('invalid'));

        const name = form.elements.name;
        const contact = form.elements.contact;
        const email = form.elements.email;
        const missing = [name, contact].filter((el) => !el.value.trim());
        if (email.value && !email.checkValidity()) {
            missing.push(email);
        }
        if (missing.length) {
            missing.forEach((el) => el.classList.add('invalid'));
            missing[0].focus();
            showError('أكمل الحقول المطلوبة بشكل صحيح.');
            return;
        }

        button.disabled = true;
        button.textContent = 'جارٍ الإرسال…';
        status.className = 'form-status';
        status.textContent = '';

        try {
            const response = await fetch(`${window.MY_VPN_API}/subscription-requests`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: JSON.stringify(Object.fromEntries(new FormData(form))),
            });
            const data = await response.json().catch(() => ({}));

            if (response.status === 201) {
                form.innerHTML = `<div class="form-done"><div class="big">✓</div><h3>وصلنا طلبك</h3><p>سنراجعه ونتواصل معك على الرقم الذي كتبته قريبًا.</p></div>`;
                return;
            }
            if (response.status === 429) {
                showError('أرسلت عدة طلبات. حاول مرة أخرى بعد قليل.');
            } else if (response.status === 422 && data.errors) {
                Object.keys(data.errors).forEach((key) => form.elements[key]?.classList.add('invalid'));
                showError(Object.values(data.errors)[0][0]);
            } else {
                showError('تعذّر إرسال الطلب. حاول مرة أخرى.');
            }
        } catch (error) {
            showError('تعذّر الاتصال. تحقق من الإنترنت وحاول مرة أخرى.');
        }
        button.disabled = false;
        button.textContent = 'إرسال الطلب';
    });
})();
