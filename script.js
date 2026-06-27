// ===============================
// LOADER С СЧЁТЧИКОМ
// ===============================
const loader = document.getElementById('loader');
const loaderCounter = document.getElementById('loaderCounter');
let progress = 0;

function updateLoader() {
    progress += Math.random() * 5 + 1;
    
    if (progress >= 100) {
        progress = 100;
        loaderCounter.textContent = '100%';
        
        setTimeout(() => {
            loader.classList.add('hidden');
            setTimeout(() => {
                if (loader && loader.parentNode) {
                    loader.remove();
                }
            }, 800);
        }, 400);
    } else {
        loaderCounter.textContent = Math.floor(progress) + '%';
        setTimeout(updateLoader, 80);
    }
}

updateLoader();

setTimeout(() => {
    if (loader && !loader.classList.contains('hidden')) {
        loader.classList.add('hidden');
        setTimeout(() => {
            if (loader && loader.parentNode) {
                loader.remove();
            }
        }, 800);
    }
}, 3500);

document.addEventListener('touchstart', () => {
    if (loader && !loader.classList.contains('hidden')) {
        loader.classList.add('hidden');
        setTimeout(() => {
            if (loader && loader.parentNode) {
                loader.remove();
            }
        }, 800);
    }
}, { once: true });


// ===============================
// СИСТЕМА КАПЕЛЬ
// ===============================
const dropsContainer = document.getElementById('dropsContainer');

function getDropsCount() {
    const width = window.innerWidth;
    if (width <= 768) return 15;
    if (width <= 1024) return 22;
    return 28;
}

const drops = [];

function createDrop(index) {
    const drop = document.createElement('div');
    drop.classList.add('drop');
    
    const size = Math.random() * 110 + 40;
    drop.style.width = size + 'px';
    drop.style.height = size + 'px';
    
    const x = Math.random() * window.innerWidth;
    const y = Math.random() * window.innerHeight;
    
    const vx = (Math.random() - 0.5) * 0.25;
    const vy = (Math.random() - 0.5) * 0.25;
    
    drop.style.left = x + 'px';
    drop.style.top = y + 'px';
    
    dropsContainer.appendChild(drop);
    
    drops.push({
        element: drop,
        x: x,
        y: y,
        vx: vx,
        vy: vy,
        size: size,
        baseVx: vx,
        baseVy: vy
    });
}

const dropsCount = getDropsCount();
for (let i = 0; i < dropsCount; i++) {
    createDrop(i);
}


// ===============================
// ФИЗИКА КАПЕЛЬ
// ===============================
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let isMouseOnPage = false;
let lastScrollY = 0;
let scrollDelta = 0;

document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    isMouseOnPage = true;
});

document.addEventListener('mouseleave', () => {
    isMouseOnPage = false;
});

window.addEventListener('scroll', () => {
    const currentScrollY = window.pageYOffset;
    scrollDelta = currentScrollY - lastScrollY;
    lastScrollY = currentScrollY;
});

function animateDrops() {
    drops.forEach(drop => {
        drop.x += drop.vx;
        drop.y += drop.vy;
        
        drop.y -= scrollDelta * 0.3;
        
        if (isMouseOnPage && window.innerWidth > 768) {
            const dx = drop.x - mouseX;
            const dy = drop.y - mouseY;
            const distance = Math.sqrt(dx * dx + dy * dy);
            const repelDistance = 200;
            
            if (distance < repelDistance) {
                const force = (1 - distance / repelDistance) * 1.5;
                const angle = Math.atan2(dy, dx);
                drop.vx += Math.cos(angle) * force * 0.15;
                drop.vy += Math.sin(angle) * force * 0.15;
            }
        }
        
        drop.vx += (drop.baseVx - drop.vx) * 0.015;
        drop.vy += (drop.baseVy - drop.vy) * 0.015;
        
        const maxSpeed = 1.5;
        if (Math.abs(drop.vx) > maxSpeed) drop.vx = drop.vx > 0 ? maxSpeed : -maxSpeed;
        if (Math.abs(drop.vy) > maxSpeed) drop.vy = drop.vy > 0 ? maxSpeed : -maxSpeed;
        
        if (drop.x < -drop.size) drop.x = window.innerWidth + drop.size;
        if (drop.x > window.innerWidth + drop.size) drop.x = -drop.size;
        if (drop.y < -drop.size) drop.y = window.innerHeight + drop.size;
        if (drop.y > window.innerHeight + drop.size) drop.y = -drop.size;
        
        drop.element.style.left = drop.x + 'px';
        drop.element.style.top = drop.y + 'px';
    });
    
    scrollDelta *= 0.92;
    
    requestAnimationFrame(animateDrops);
}

animateDrops();

let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        drops.length = 0;
        dropsContainer.innerHTML = '';
        
        const newCount = getDropsCount();
        for (let i = 0; i < newCount; i++) {
            createDrop(i);
        }
    }, 300);
});


// ===============================
// КАСТОМНЫЙ КУРСОР
// ===============================
const cursor = document.getElementById('cursor');
const cursorDot = document.getElementById('cursorDot');

if (cursor && cursorDot && window.innerWidth > 768) {
    let cursorX = 0, cursorY = 0;
    
    document.addEventListener('mousemove', (e) => {
        cursorDot.style.left = e.clientX + 'px';
        cursorDot.style.top = e.clientY + 'px';
    });
    
    function animateCursor() {
        const speed = 0.15;
        cursorX += (mouseX - cursorX) * speed;
        cursorY += (mouseY - cursorY) * speed;
        cursor.style.left = cursorX + 'px';
        cursor.style.top = cursorY + 'px';
        requestAnimationFrame(animateCursor);
    }
    animateCursor();
    
    const interactiveElements = document.querySelectorAll('a, button, .magnetic, .service-row, .project-item, .stack-item, .contact-link, .calc-option, .price-card, .process-step, .faq-item, .form-input');
    
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
    });
}


// ===============================
// МАГНИТНЫЕ КНОПКИ
// ===============================
const magneticElements = document.querySelectorAll('.magnetic');

magneticElements.forEach(el => {
    el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        
        el.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
        el.style.transition = 'transform 0.2s ease-out';
    });
    
    el.addEventListener('mouseleave', () => {
        el.style.transform = 'translate(0, 0)';
        el.style.transition = 'transform 0.5s ease-out';
    });
});


// ===============================
// АНИМАЦИЯ ЦИФР В ABOUT
// ===============================
const aboutStats = document.querySelectorAll('.about-stat__num[data-target]');
let statsAnimated = false;

function animateStats() {
    if (statsAnimated) return;
    statsAnimated = true;
    
    aboutStats.forEach(stat => {
        const target = parseInt(stat.getAttribute('data-target'));
        let current = 0;
        const duration = 2000;
        const step = target / (duration / 16);
        
        const timer = setInterval(() => {
            current += step;
            if (current >= target) {
                stat.textContent = target;
                clearInterval(timer);
            } else {
                stat.textContent = Math.floor(current);
            }
        }, 16);
    });
}

const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateStats();
        }
    });
}, { threshold: 0.3 });

const aboutSection = document.querySelector('.about');
if (aboutSection) statsObserver.observe(aboutSection);


// ===============================
// АНИМАЦИЯ ПОЯВЛЕНИЯ
// ===============================
const animateElements = document.querySelectorAll('.service-row, .project-item, .stack-item, .contact-link, .about__title, .about__text, .process-step, .price-card, .faq-item, .calculator__wrapper');

animateElements.forEach(el => {
    el.classList.add('animate');
});

const animateObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
});

animateElements.forEach(el => animateObserver.observe(el));


// ===============================
// SMOOTH SCROLL
// ===============================
const links = document.querySelectorAll('a[href^="#"]');

links.forEach(link => {
    link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        
        if (href === '#') {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }
        
        const target = document.querySelector(href);
        if (target) {
            e.preventDefault();
            const offsetTop = target.offsetTop - 100;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});


// ===============================
// АКТИВНАЯ ССЫЛКА В МЕНЮ
// ===============================
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav__link');

window.addEventListener('scroll', () => {
    const scrollY = window.pageYOffset;
    
    sections.forEach(section => {
        const sectionHeight = section.offsetHeight;
        const sectionTop = section.offsetTop - 150;
        const sectionId = section.getAttribute('id');
        const link = document.querySelector(`.nav__link[href="#${sectionId}"]`);
        
        if (link) {
            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                link.style.color = '#8b5cf6';
                link.style.opacity = '1';
            } else {
                link.style.color = '';
                link.style.opacity = '';
            }
        }
    });
});


// ===============================
// БУРГЕР-МЕНЮ
// ===============================
const burger = document.getElementById('burger');
const nav = document.getElementById('nav');

if (burger && nav) {
    burger.addEventListener('click', () => {
        nav.classList.toggle('active');
        burger.classList.toggle('active');
    });
    
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            nav.classList.remove('active');
            burger.classList.remove('active');
        });
    });
}


// ===============================
// ПОЯВЛЕНИЕ HERO
// ===============================
const heroLines = document.querySelectorAll('.hero__line');

heroLines.forEach((line) => {
    line.style.opacity = '0';
    line.style.transform = 'translateY(80px)';
    line.style.transition = `opacity 1s ease, transform 1s ease`;
});

setTimeout(() => {
    heroLines.forEach((line, index) => {
        setTimeout(() => {
            line.style.opacity = '1';
            line.style.transform = 'translateY(0)';
        }, index * 150);
    });
}, 3500);


// ===============================
// ПАРАЛЛАКС BLOB
// ===============================
const bgBlobs = document.querySelectorAll('.bg-blob');

window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    
    bgBlobs.forEach((blob, index) => {
        const speed = (index + 1) * 0.3;
        const yPos = scrolled * speed * 0.1;
        blob.style.transform = `translateY(${yPos}px)`;
    });
});


// ===============================
// 3D ЭФФЕКТ НА КАРТОЧКАХ
// ===============================
const glassCards = document.querySelectorAll('.glass-card:not(.calculator__wrapper):not(.contact__form):not(.faq-item)');

glassCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = (y - centerY) / 20;
        const rotateY = (centerX - x) / 20;
        
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
    });
    
    card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
    });
});


// ===============================
// 💰 КАЛЬКУЛЯТОР-КОНСТРУКТОР ⭐
// ===============================

// 💎 ЦЕНЫ — МЕНЯЙ ЗДЕСЬ ЕСЛИ НУЖНО
const PRICES = {
    types: {
        landing: { price: 5000, label: 'Лендинг' },
        visitka: { price: 10000, label: 'Сайт-визитка' },
        shop: { price: 25000, label: 'Интернет-магазин' },
        update: { price: 1500, label: 'Доработка' }
    },
    platforms: {
        code: { price: 0, label: 'Чистый код' },
        tilda: { price: 0, label: 'Tilda' },
        wordpress: { price: 3000, label: 'WordPress' },
        figma: { price: 2000, label: 'По Figma' }
    },
    urgencyMultipliers: {
        normal: 1.0,
        urgent: 1.3
    }
};

// СРОКИ для каждого типа
const TIMES = {
    landing: { normal: '3-5 дней', urgent: '1-2 дня' },
    visitka: { normal: '5-7 дней', urgent: '2-3 дня' },
    shop: { normal: '7-14 дней', urgent: '4-7 дней' },
    update: { normal: '1-2 дня', urgent: '1 день' }
};

const calcTotalEl = document.getElementById('calcTotal');
const calcTimeEl = document.getElementById('calcTime');
const calcDataField = document.getElementById('calcDataField');

function calculateTotal() {
    let total = 0;
    let selectedType = 'landing';
    let selectedPlatform = 'code';
    let selectedOptions = [];
    let urgencyMultiplier = 1;
    let urgencyLabel = 'normal';
    
    // Тип сайта
    const typeInput = document.querySelector('input[name="type"]:checked');
    if (typeInput) {
        total += parseFloat(typeInput.dataset.price);
        selectedType = typeInput.value;
    }
    
    // Платформа
    const platformInput = document.querySelector('input[name="platform"]:checked');
    if (platformInput) {
        total += parseFloat(platformInput.dataset.price);
        selectedPlatform = platformInput.value;
    }
    
    // Дополнительные опции
    const optionsInputs = document.querySelectorAll('input[name="options"]:checked');
    optionsInputs.forEach(opt => {
        total += parseFloat(opt.dataset.price);
        selectedOptions.push({
            label: opt.dataset.label,
            price: opt.dataset.price
        });
    });
    
    // Срочность (коэффициент)
    const urgencyInput = document.querySelector('input[name="urgency"]:checked');
    if (urgencyInput) {
        urgencyMultiplier = parseFloat(urgencyInput.dataset.multiplier);
        urgencyLabel = urgencyInput.value;
    }
    
    total = Math.round(total * urgencyMultiplier);
    
    // Анимация цифры
    animateNumber(calcTotalEl, parseInt(calcTotalEl.textContent.replace(/\D/g, '') || '0'), total);
    
    // Срок
    if (calcTimeEl && TIMES[selectedType]) {
        const timeText = TIMES[selectedType][urgencyLabel];
        calcTimeEl.textContent = `⏱ Срок: ${timeText}`;
    }
    
    // Сохраняем расчёт для формы
    if (calcDataField) {
        let calcSummary = `\n━━━━━━━━━━━━━━━━━━━━━━━\n`;
        calcSummary += `📊 РАСЧЁТ КАЛЬКУЛЯТОРА:\n`;
        calcSummary += `━━━━━━━━━━━━━━━━━━━━━━━\n`;
        calcSummary += `✅ Тип: ${PRICES.types[selectedType].label} (${PRICES.types[selectedType].price.toLocaleString('ru-RU')} ₽)\n`;
        calcSummary += `✅ Платформа: ${PRICES.platforms[selectedPlatform].label} (+${PRICES.platforms[selectedPlatform].price.toLocaleString('ru-RU')} ₽)\n`;
        
        if (selectedOptions.length > 0) {
            calcSummary += `\n📦 Доп. опции:\n`;
            selectedOptions.forEach(opt => {
                calcSummary += `  • ${opt.label} (+${parseInt(opt.price).toLocaleString('ru-RU')} ₽)\n`;
            });
        }
        
        if (urgencyMultiplier > 1) {
            calcSummary += `\n⚡ Срочно: +30%\n`;
        }
        
        calcSummary += `\n━━━━━━━━━━━━━━━━━━━━━━━\n`;
        calcSummary += `💰 ИТОГО: ${total.toLocaleString('ru-RU')} ₽\n`;
        calcSummary += `⏱ Срок: ${TIMES[selectedType][urgencyLabel]}\n`;
        calcSummary += `━━━━━━━━━━━━━━━━━━━━━━━`;
        
        calcDataField.value = calcSummary;
    }
}

// Анимация изменения числа
function animateNumber(element, start, end) {
    const duration = 400;
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(start + (end - start) * easeOut);
        
        element.textContent = current.toLocaleString('ru-RU');
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}

// Слушатели событий на калькуляторе
const calcInputs = document.querySelectorAll('.calc-option input');
calcInputs.forEach(input => {
    input.addEventListener('change', calculateTotal);
});

// Кнопка "Заказать сайт" → скролл к форме
const calcOrderBtn = document.getElementById('calcOrderBtn');
if (calcOrderBtn) {
    calcOrderBtn.addEventListener('click', (e) => {
        e.preventDefault();
        calculateTotal(); // Обновляем расчёт перед скроллом
        const contactSection = document.getElementById('contact');
        if (contactSection) {
            const offsetTop = contactSection.offsetTop - 100;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
}

// Запускаем расчёт при загрузке
calculateTotal();


// ===============================
// ❓ FAQ АККОРДЕОНЫ
// ===============================
const faqItems = document.querySelectorAll('.faq-item');

faqItems.forEach(item => {
    const question = item.querySelector('.faq-item__question');
    
    question.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        
        // Закрываем все остальные
        faqItems.forEach(other => {
            other.classList.remove('active');
        });
        
        // Открываем текущий (если был закрыт)
        if (!isActive) {
            item.classList.add('active');
        }
    });
});


// ===============================
// 📧 ФОРМА ЗАЯВКИ
// ===============================
const contactForm = document.getElementById('contactForm');

if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        // Обновляем данные калькулятора перед отправкой
        calculateTotal();
        
        const submitBtn = contactForm.querySelector('.form-submit');
        const originalText = submitBtn.innerHTML;
        
        // Меняем кнопку на "Отправка..."
        submitBtn.innerHTML = '<span>Отправка...</span> <i class="fas fa-spinner fa-spin"></i>';
        submitBtn.disabled = true;
        
        // FormSubmit сам обработает отправку
        // Через 3 секунды вернём кнопку (на случай ошибки)
        setTimeout(() => {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }, 3000);
    });
}


// ===============================
// 💧 ПРИВЕТСТВИЕ В КОНСОЛИ
// ===============================
console.log('%c💧 WEBLY.studio', 'color: #8b5cf6; font-size: 60px; font-weight: bold; letter-spacing: -3px;');
console.log('%cПривет, разработчик! 👋', 'color: #ffffff; font-size: 18px;');
console.log('%cDigital creator from Yekaterinburg', 'color: #a0a0a0; font-size: 14px; font-style: italic;');
console.log('%c📞 Telegram: @grinch1111111', 'color: #ec4899; font-size: 14px;');
console.log('%c📺 Channel: @studio_webly', 'color: #ec4899; font-size: 14px;');
console.log('%c💼 Kwork: kwork.ru/user/artem_webly', 'color: #ec4899; font-size: 14px;');
console.log('%c📧 Email: poluskinartem1@gmail.com', 'color: #ec4899; font-size: 14px;');
console.log('%cСоздано с любовью и жидким стеклом 💧✨', 'color: #6366f1; font-size: 14px; font-weight: bold;');
console.log('%c© 2025-2026 Webly Studio', 'color: #8b5cf6; font-size: 12px; letter-spacing: 2px;');
console.log('%c🚀 Хочешь такой же сайт? Пиши в Telegram!', 'color: #22c55e; font-size: 14px; font-weight: bold;');