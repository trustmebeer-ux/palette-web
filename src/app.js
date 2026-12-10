import { normalizeServer, makePalette, createClient } from './logic.js';
const $ = id => document.getElementById(id);
let client;
let busy = false;
$('server').value = localStorage.getItem('palette-server') || 'http://localhost:8765';
function status(message, error = false) {
  $('status').textContent = message;
  $('status').classList.toggle('error', error);
}
function show(items) {
  $('items').replaceChildren();
  $('count').textContent = `${items.length} шт.`;
  if (!items.length) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = 'Пока нет палитр. Создайте первую!';
    $('items').append(empty);
  }
  for (const item of items) {
    const card = document.createElement('article');
    card.className = 'palette';
    const title = document.createElement('h3');
    title.textContent = item.name;
    const swatches = document.createElement('div');
    swatches.className = 'swatches';
    for (const color of item.colors) {
      const swatch = document.createElement('div');
      swatch.className = 'swatch';
      const block = document.createElement('div');
      block.style.backgroundColor = color;
      const code = document.createElement('code');
      code.textContent = color;
      swatch.append(block, code);
      swatches.append(swatch);
    }
    const button = document.createElement('button');
    button.className = 'delete';
    button.textContent = 'Удалить';
    button.addEventListener('click', () => action(async () => {
      await client.remove(item.id);
      await refresh();
    }));
    card.append(title, swatches, button);
    $('items').append(card);
  }
}
async function refresh() {
  show(await client.list());
  status('Сервер подключён');
}
async function action(work) {
  if (busy) return;
  busy = true;
  try { await work(); }
  catch (error) { status(`Ошибка: ${error.message}. Проверьте адрес и запуск сервера.`, true); }
  finally { busy = false; }
}
async function connect() {
  const address = normalizeServer($('server').value);
  client = createClient(address);
  localStorage.setItem('palette-server', address);
  $('server').value = address;
  await refresh();
}
$('connect').addEventListener('submit', event => { event.preventDefault(); action(connect); });
$('create').addEventListener('submit', event => {
  event.preventDefault();
  action(async () => {
    if (!client) throw new Error('Сначала подключитесь к серверу');
    await client.add(makePalette($('name').value, $('colors').value));
    $('create').reset();
    await refresh();
  });
});
$('example').addEventListener('click', () => {
  $('name').value = 'Вечернее небо';
  $('colors').value = '#202B53, #8168A8, #F1A08C, #F8D8AD';
});
// Первый запуск требует явного подключения, а сохранённый адрес используется повторно.
if (localStorage.getItem('palette-server')) action(connect);
