export function normalizeServer(value) {
  const trimmed = value.trim();
  if (!trimmed) throw new Error('Укажите адрес сервера');
  const url = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error('Используйте обычный HTTP(S)-адрес сервера');
  }
  return url.href.replace(/\/+$/, '');
}

export function makePalette(name, input) {
  name = name.trim();
  const colors = input.split(/[\s,;]+/).filter(Boolean).map(c => c.toUpperCase());
  if (!name || name.length > 60) throw new Error('Название: от 1 до 60 символов');
  if (colors.length < 2 || colors.length > 8 || colors.some(c => !/^#[0-9A-F]{6}$/.test(c))) {
    throw new Error('Введите от 2 до 8 цветов в формате #RRGGBB');
  }
  return { name, colors };
}

export function createClient(base, fetcher = globalThis.fetch) {
  async function request(path, method = 'GET', data) {
    const options = { method };
    if (data !== undefined) {
      options.headers = { 'Content-Type': 'application/json' };
      options.body = JSON.stringify(data);
    }
    const response = await fetcher(base + path, options);
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.error || `HTTP ${response.status}`);
    }
    return response.status === 204 ? undefined : response.json();
  }
  return {
    list: () => request('/palettes'),
    add: palette => request('/palettes', 'POST', palette),
    remove: id => request(`/palettes/${encodeURIComponent(id)}`, 'DELETE'),
  };
}
