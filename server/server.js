const express = require('express');
const fs = require('fs');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;
const ROUTE_FILE = 'route.json';

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Логирование запросов
app.use((req, res, next) => {
    console.log(`📝 ${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// Сохранение маршрута
app.post('/save', (req, res) => {
    try {
        const routeData = req.body;
        
        if (!routeData || !Array.isArray(routeData)) {
            return res.status(400).send('Некорректные данные');
        }
        
        fs.writeFileSync(ROUTE_FILE, JSON.stringify(routeData, null, 2));
        console.log(`✅ Маршрут сохранён: ${routeData.length} точек`);
        res.send(`Маршрут сохранён (${routeData.length} точек)`);
    } catch (error) {
        console.error('❌ Ошибка сохранения:', error);
        res.status(500).send('Ошибка сохранения на сервере');
    }
});

// Загрузка маршрута
app.get('/load', (req, res) => {
    try {
        if (fs.existsSync(ROUTE_FILE)) {
            const data = fs.readFileSync(ROUTE_FILE, 'utf8');
            const routeData = JSON.parse(data);
            console.log(`📤 Маршрут загружен: ${routeData.length} точек`);
            res.json(routeData);
        } else {
            console.log('📭 Нет сохранённых маршрутов');
            res.json([]);
        }
    } catch (error) {
        console.error('❌ Ошибка загрузки:', error);
        res.status(500).json({ error: 'Ошибка загрузки маршрута' });
    }
});

// Удаление маршрута
app.delete('/delete', (req, res) => {
    try {
        if (fs.existsSync(ROUTE_FILE)) {
            fs.unlinkSync(ROUTE_FILE);
            console.log('🗑️ Маршрут удалён');
            res.send('Маршрут удалён');
        } else {
            res.send('Маршрут не найден');
        }
    } catch (error) {
        console.error('❌ Ошибка удаления:', error);
        res.status(500).send('Ошибка удаления');
    }
});

// Статистика сервера
app.get('/stats', (req, res) => {
    try {
        let exists = fs.existsSync(ROUTE_FILE);
        let stats = exists ? fs.statSync(ROUTE_FILE) : null;
        
        res.json({
            status: 'running',
            port: PORT,
            routeExists: exists,
            routeSize: stats ? stats.size : 0,
            lastModified: stats ? stats.mtime : null
        });
    } catch (error) {
        res.status(500).json({ error: 'Ошибка получения статистики' });
    }
});

// Запуск сервера
app.listen(PORT, () => {
    console.log('=' .repeat(50));
    console.log('🗺️  Туристическая карта - Сервер запущен');
    console.log('=' .repeat(50));
    console.log(`🚀 Сервер: http://localhost:${PORT}`);
    console.log(`📁 Файл маршрутов: ${ROUTE_FILE}`);
    console.log(`💡 Доступные эндпоинты:`);
    console.log(`   POST   /save    - сохранить маршрут`);
    console.log(`   GET    /load    - загрузить маршрут`);
    console.log(`   DELETE /delete  - удалить маршрут`);
    console.log(`   GET    /stats   - статистика сервера`);
    console.log('=' .repeat(50));
});