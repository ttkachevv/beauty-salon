
// Анимации появления элементов
const elements = document.querySelectorAll(
    '.service-card, .about-content, .gallery-item, .contacts-content'
);

const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.15 });

elements.forEach((element) => {
    element.classList.add('reveal');
    observer.observe(element);
});

// Плавная прокрутка
document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
        const target = document.querySelector(link.getAttribute('href'));

        if (target) {
            event.preventDefault();
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// Окно онлайн-записи
const bookingOverlay = document.getElementById('bookingOverlay');
const openBooking = document.getElementById('openBooking');
const openBookingHeader = document.getElementById('openBookingHeader');
const closeBooking = document.getElementById('closeBooking');

function showBooking() {
    bookingOverlay.classList.add('active');
    document.body.classList.add('booking-open');
}

function hideBooking() {
    bookingOverlay.classList.remove('active');
    document.body.classList.remove('booking-open');
}

openBooking.addEventListener('click', showBooking);
openBookingHeader.addEventListener('click', showBooking);
closeBooking.addEventListener('click', hideBooking);

// Закрытие при нажатии на затемнённую область
bookingOverlay.addEventListener('click', (event) => {
    if (event.target === bookingOverlay) {
        hideBooking();
    }
});

// Закрытие клавишей Escape
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        hideBooking();
    }
});

// Выбор даты и свободного времени
const bookingDate = document.getElementById('bookingDate');
const bookingTime = document.getElementById('bookingTime');

const today = new Date();
const localToday = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
].join('-');

bookingDate.min = localToday;


bookingDate.addEventListener('change', async () => {
    bookingTime.innerHTML = '<option value="">Загрузка времени...</option>';

    if (!bookingDate.value) return;

    try {
        const response = await fetch(
            `/api/available-times?date=${bookingDate.value}`
        );

        const result = await response.json();

        bookingTime.innerHTML = '<option value="">Выбери время</option>';

        if (!result.success || result.times.length === 0) {
            bookingTime.innerHTML = '<option value="">Свободного времени нет</option>';
            return;
        }

        result.times.forEach((time) => {
            const option = document.createElement('option');
            option.value = time;
            option.textContent = time;
            bookingTime.appendChild(option);
        });

    } catch (error) {
        bookingTime.innerHTML = '<option value="">Ошибка загрузки</option>';
    }
});

// Отправка записи на сервер
const bookingForm = document.getElementById('bookingForm');
const bookingMessage = document.getElementById('bookingMessage');


bookingForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const button = bookingForm.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = 'Отправка...';
    bookingMessage.textContent = '';

    const booking = {
        service: document.getElementById('bookingService').value,
        date: bookingDate.value,
        time: bookingTime.value,
        name: document.getElementById('bookingName').value.trim(),
        phone: document.getElementById('bookingPhone').value.trim()
    };

    try {
        const response = await fetch('/api/bookings', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(booking)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Не удалось создать запись');
        }

        const [year, month, day] = booking.date.split('-');
        const formattedDate = `${day}.${month}.${year}`;

      
document.getElementById('successService').textContent = booking.service;
document.getElementById('successDate').textContent = formattedDate;
document.getElementById('successTime').textContent = booking.time;

document.getElementById('successOverlay').classList.add('active');


        bookingForm.reset();
        bookingTime.innerHTML = '<option value="">Сначала выбери дату</option>';

    } catch (error) {
        bookingMessage.textContent = error.message;
    } finally {
        button.disabled = false;
        button.textContent = 'Подтвердить запись';
    }
});


const successOverlay = document.getElementById('successOverlay');
const closeSuccess = document.getElementById('closeSuccess');
const successOk = document.getElementById('successOk');

// Закрытие по крестику
closeSuccess.addEventListener('click', () => {
    successOverlay.classList.remove('active');
});

// Закрытие по кнопке «Отлично!»
successOk.addEventListener('click', () => {
    successOverlay.classList.remove('active');
});

// Закрытие при нажатии на затемнённый фон
successOverlay.addEventListener('click', (event) => {
    if (event.target === successOverlay) {
        successOverlay.classList.remove('active');
    }
});

// Закрытие клавишей Escape
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        successOverlay.classList.remove('active');
    }
});



