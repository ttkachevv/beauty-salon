
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use(express.static(__dirname));

// Временное хранилище записей.
// Позже подключим постоянную базу данных.
const bookings = [];

const availableTimes = [
    '10:00', '11:00', '12:00',
    '13:00', '14:00', '15:00',
    '16:00', '17:00', '18:00'
];

// Получить занятые часы на выбранную дату
app.get('/api/available-times', (req, res) => {
    const { date } = req.query;

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return res.status(400).json({
            success: false,
            message: 'Укажите правильную дату'
        });
    }

    const bookedTimes = bookings
        .filter(booking => booking.date === date)
        .map(booking => booking.time);

    const freeTimes = availableTimes.filter(
        time => !bookedTimes.includes(time)
    );

    res.json({
        success: true,
        times: freeTimes
    });
});

// Создать новую запись
app.post('/api/bookings', (req, res) => {
    const { service, date, time, name, phone } = req.body;

    if (!service || !date || !time || !name || !phone) {
        return res.status(400).json({
            success: false,
            message: 'Заполните все поля'
        });
    }

    const dateParts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);

if (!dateParts) {
    return res.status(400).json({
        success: false,
        message: 'Некорректная дата'
    });
}

const year = Number(dateParts[1]);
const month = Number(dateParts[2]);
const day = Number(dateParts[3]);

const selectedDate = new Date(year, month - 1, day);

if (
    selectedDate.getFullYear() !== year ||
    selectedDate.getMonth() !== month - 1 ||
    selectedDate.getDate() !== day
) {
    return res.status(400).json({
        success: false,
        message: 'Некорректная дата'
    });
}

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
        return res.status(400).json({
            success: false,
            message: 'Нельзя записаться на прошедшую дату'
        });
    }

    if (!availableTimes.includes(time)) {
        return res.status(400).json({
            success: false,
            message: 'Выберите время из расписания'
        });
    }

    const alreadyBooked = bookings.some(
        booking => booking.date === date && booking.time === time
    );

    if (alreadyBooked) {
        return res.status(409).json({
            success: false,
            message: 'Это время уже занято. Выберите другое.'
        });
    }

    const booking = {
        id: Date.now(),
        service,
        date,
        time,
        name: String(name).trim(),
        phone: String(phone).trim()
    };

    bookings.push(booking);

    console.log('Новая запись:', booking);

    res.json({
        success: true,
        message: 'Запись успешно создана!'
    });
});

app.listen(PORT, () => {
    console.log(`Beauty Studio запущен на порту ${PORT}`);
});
