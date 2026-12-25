const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Shows a short message at the bottom of the page. */
const toast = (() => {
    const box = document.getElementById('toast');
    let timer;
    return (message) => {
        box.textContent = message;
        box.classList.add('show');
        clearTimeout(timer);
        timer = setTimeout(() => box.classList.remove('show'), 2600);
    };
})();

// Sections slide in when they reach the screen, cards of one row one after the other.
(() => {
    const items = document.querySelectorAll('.reveal');
    document.querySelectorAll('.features, .steps').forEach((row) => {
        [...row.children].forEach((card, index) => card.style.setProperty('--delay', `${(index % 3) * 0.09}s`));
    });
    if (!('IntersectionObserver' in window)) {
        items.forEach((item) => item.classList.add('in'));
        return;
    }
    const observer = new IntersectionObserver((entries) => {
        entries.filter((entry) => entry.isIntersecting).forEach((entry) => {
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.12 });
    items.forEach((item) => observer.observe(item));
})();

// Scroll progress, the highlighted menu link, and the phone menu.
(() => {
    const bar = document.getElementById('progress');
    const menu = document.getElementById('menu');
    const button = document.querySelector('.menu-btn');
    const links = [...menu.querySelectorAll('a')];
    const sections = links.map((link) => document.querySelector(link.getAttribute('href')));
    let isQueued = false;

    const update = () => {
        isQueued = false;
        const room = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = `scaleX(${room > 0 ? Math.min(1, window.scrollY / room) : 0})`;
        const middle = window.innerHeight * 0.4;
        links.forEach((link, index) => {
            const box = sections[index].getBoundingClientRect();
            const isActive = box.top <= middle && box.bottom > middle;
            link.classList.toggle('active', isActive);
            if (isActive) {
                link.setAttribute('aria-current', 'true');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    };
    window.addEventListener('scroll', () => {
        if (!isQueued) {
            isQueued = true;
            requestAnimationFrame(update);
        }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();

    const setOpen = (isOpen) => {
        menu.classList.toggle('open', isOpen);
        button.setAttribute('aria-expanded', String(isOpen));
    };
    button.addEventListener('click', () => setOpen(!menu.classList.contains('open')));
    links.forEach((link) => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('click', (event) => {
        if (!event.target.closest('.nav')) {
            setOpen(false);
        }
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && menu.classList.contains('open')) {
            setOpen(false);
            button.focus();
        }
    });
})();

// The phone in the hero works like the app: press the button to connect and disconnect.
(() => {
    const phone = document.getElementById('phone');
    const power = document.getElementById('power');
    const pill = document.getElementById('pill');
    const state = document.getElementById('state');
    const timer = document.getElementById('timer');
    const down = document.getElementById('down');
    const up = document.getElementById('up');
    const hint = document.getElementById('try-me');
    const pad = (number) => String(number).padStart(2, '0');
    let ticking;
    let pending;

    const show = (name, pillText, stateText) => {
        phone.dataset.state = name;
        pill.textContent = pillText;
        state.textContent = stateText;
        power.setAttribute('aria-pressed', String(name === 'on'));
    };

    const connect = () => {
        show('busy', 'لحظة', 'جارٍ الاتصال…');
        pending = setTimeout(() => {
            let seconds = 0;
            let downMb = 0;
            let upMb = 0;
            const render = () => {
                timer.textContent = `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
                down.textContent = `${downMb.toFixed(1)} MB`;
                up.textContent = `${upMb.toFixed(1)} MB`;
            };
            show('on', 'محمي', 'متصل');
            render();
            ticking = setInterval(() => {
                seconds += 1;
                downMb += 0.2 + Math.random() * 1.6;
                upMb += 0.05 + Math.random() * 0.2;
                render();
            }, 1000);
        }, 1300);
    };

    const disconnect = () => {
        clearTimeout(pending);
        clearInterval(ticking);
        show('off', 'غير محمي', 'غير متصل');
        down.textContent = '—';
        up.textContent = '—';
    };

    power.addEventListener('click', () => {
        hint.classList.add('gone');
        if (phone.dataset.state === 'off') {
            connect();
        } else {
            disconnect();
        }
    });

    // The phone leans toward the pointer.
    if (!calm && window.matchMedia('(hover: hover)').matches) {
        const hero = document.querySelector('.hero');
        hero.addEventListener('pointermove', (event) => {
            const box = hero.getBoundingClientRect();
            phone.style.setProperty('--ry', `${((event.clientX - box.left) / box.width - 0.5) * 14}deg`);
            phone.style.setProperty('--rx', `${(0.5 - (event.clientY - box.top) / box.height) * 10}deg`);
        });
        hero.addEventListener('pointerleave', () => {
            phone.style.setProperty('--ry', '0deg');
            phone.style.setProperty('--rx', '0deg');
        });
    }
})();

// Light under the pointer on cards, and a wave on pressed buttons.
document.querySelectorAll('.feature, .steps li, .pcard').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
        const box = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${event.clientX - box.left}px`);
        card.style.setProperty('--my', `${event.clientY - box.top}px`);
    });
});
if (!calm) {
    document.querySelectorAll('.btn').forEach((button) => {
        button.addEventListener('pointerdown', (event) => {
            const box = button.getBoundingClientRect();
            const wave = document.createElement('span');
            wave.className = 'wave';
            wave.style.left = `${event.clientX - box.left}px`;
            wave.style.top = `${event.clientY - box.top}px`;
            wave.addEventListener('animationend', () => wave.remove());
            button.append(wave);
        });
    });
}

document.querySelectorAll('a[download]').forEach((link) => {
    link.addEventListener('click', () => toast('بدأ التحميل. افتح الملف بعد انتهائه لتثبيت التطبيق.'));
});

document.querySelectorAll('[data-copy]').forEach((button) => {
    button.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(document.getElementById(button.dataset.copy).textContent.trim());
            toast('تم النسخ');
        } catch (error) {
            toast('تعذّر النسخ. حدّد النص وانسخه يدويًا.');
        }
    });
});

// What a watcher sees: the typed text, really encrypted in the browser with a throwaway key.
(async () => {
    const input = document.getElementById('plain');
    const output = document.getElementById('cipher');
    if (!window.crypto?.subtle) {
        return;
    }
    const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt']);
    let latest = 0;
    const encrypt = async () => {
        const turn = ++latest;
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const bytes = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(input.value));
        if (turn === latest) {
            const hex = [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
            output.textContent = hex.match(/.{1,4}/g).join(' ');
        }
    };
    input.addEventListener('input', encrypt);
    encrypt();
})();

// Questions open and close smoothly, one at a time.
(() => {
    const questions = [...document.querySelectorAll('.faq details')];
    const slide = (question, isOpening) => {
        const answer = question.querySelector('p');
        answer.getAnimations().forEach((animation) => animation.cancel());
        if (isOpening) {
            question.open = true;
        }
        if (calm) {
            question.open = isOpening;
            return;
        }
        const full = { height: `${answer.offsetHeight}px`, paddingBottom: '22px', opacity: 1 };
        const none = { height: '0px', paddingBottom: '0px', opacity: 0 };
        const animation = answer.animate(isOpening ? [none, full] : [full, none], { duration: 260, easing: 'ease' });
        question.dataset.closing = String(!isOpening);
        animation.onfinish = () => {
            question.open = isOpening;
            question.dataset.closing = 'false';
        };
    };
    questions.forEach((question) => {
        question.querySelector('summary').addEventListener('click', (event) => {
            event.preventDefault();
            const isOpening = !question.open || question.dataset.closing === 'true';
            if (isOpening) {
                questions.filter((other) => other !== question && other.open).forEach((other) => slide(other, false));
            }
            slide(question, isOpening);
        });
    });
})();

document.getElementById('year').textContent = new Date().getFullYear();

// The subscription form.
(() => {
    const form = document.getElementById('subscribe-form');
    const status = form.querySelector('.form-status');
    const button = form.querySelector('button[type=submit]');
    const fields = [form.elements.name, form.elements.contact, form.elements.email, form.elements.note];

    const clearError = (field) => {
        field.classList.remove('invalid');
        field.removeAttribute('aria-invalid');
        field.parentElement.querySelector('.error')?.remove();
    };
    const markError = (field, message) => {
        clearError(field);
        field.classList.add('invalid');
        field.setAttribute('aria-invalid', 'true');
        const note = document.createElement('small');
        note.className = 'error';
        note.textContent = message;
        field.parentElement.append(note);
    };
    const refuse = (message = '') => {
        status.className = 'form-status err';
        status.textContent = message;
        button.classList.remove('shake');
        void button.offsetWidth;
        button.classList.add('shake');
    };
    fields.forEach((field) => field.addEventListener('input', () => clearError(field)));

    const problems = () => {
        const [name, contact, email] = fields;
        const digits = (contact.value.match(/[0-9٠-٩]/g) || []).length;
        return [
            [name, !name.value.trim(), 'اكتب اسمك.'],
            [contact, digits < 7 || digits > 15, 'اكتب رقمًا صحيحًا مع رمز البلد.'],
            [email, !email.checkValidity(), 'البريد غير صحيح. مثال: name@example.com'],
        ].filter(([, isWrong]) => isWrong);
    };

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        fields.forEach(clearError);
        status.textContent = '';

        const found = problems();
        if (found.length) {
            found.forEach(([field, , message]) => markError(field, message));
            found[0][0].focus();
            refuse();
            return;
        }

        button.disabled = true;
        button.textContent = 'جارٍ الإرسال…';
        try {
            const response = await fetch(`${window.MY_VPN_API}/subscription-requests`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: JSON.stringify(Object.fromEntries(new FormData(form))),
            });
            const data = await response.json().catch(() => ({}));

            if (response.status === 201) {
                form.innerHTML = '<div class="form-done" tabindex="-1"><div class="big">✓</div><h3>وصلنا طلبك</h3><p>سنراجعه ونتواصل معك على الرقم الذي كتبته قريبًا.</p></div>';
                form.firstElementChild.focus({ preventScroll: true });
                form.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
                return;
            }
            if (response.status === 429) {
                refuse('أرسلت عدة طلبات. حاول مرة أخرى بعد ساعة.');
            } else if (response.status === 422 && data.errors) {
                Object.entries(data.errors).forEach(([key, messages]) => {
                    const field = fields.find((item) => item.name === key);
                    if (field) {
                        markError(field, messages[0]);
                    }
                });
                refuse('راجع الحقول المحددة.');
            } else {
                refuse('تعذّر إرسال الطلب. حاول مرة أخرى.');
            }
        } catch (error) {
            refuse('تعذّر الاتصال. تحقق من الإنترنت وحاول مرة أخرى.');
        }
        button.disabled = false;
        button.textContent = 'إرسال الطلب';
    });
})();
