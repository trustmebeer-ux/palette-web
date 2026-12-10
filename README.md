# Palette Studio — ЛР №7

Веб-интерфейс для коллекции цветовых палитр. HTML, CSS, JavaScript, Node.js (сборка, тесты), GitHub Actions. Код подготовлен с помощью ChatGPT.

1. Запустите сервер: `docker run --rm -p 127.0.0.1:8765:8765 -v palette-data:/data ghcr.io/trustmebeer-ux/palette-api:latest`.
2. Откройте https://trustmebeer-ux.github.io/palette-web/ в браузере на том же компьютере. Если сервер в виртуальной машине, используйте браузер виртуальной машины или SSH-туннель на порт 8765.
3. Введите `http://localhost:8765` и нажмите «Подключить». Разрешите локальный сетевой доступ, если браузер спросит.
4. Создавайте палитры из 2–8 HEX-цветов, просматривайте и удаляйте их. Адрес сервера сохраняется в localStorage.

OpenAPI: https://trustmebeer-ux.github.io/palette-api/ .

Команды: `npm test` — тесты, `npm run check` — синтаксическая проверка, `npm run build` — сборка в dist/. Зависимостей npm нет. Pull Request запускает две независимые проверки; push в main публикует собранный сайт на GitHub Pages.

Автоматические проверки CI/CD.
