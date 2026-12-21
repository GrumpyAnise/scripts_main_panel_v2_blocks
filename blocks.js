// Каждый блок = { title, run(api) }. panel.js трогать не нужно.
window.__VKBLOCKS = [];

window.__VKBLOCKS.push({
  title: 'Ссылки на фото',
  async run(api) {
    const list = await api.collect();
    api.out(list.map(id => 'https://vk.ru/photo' + id).join('\n'));
    api.status('ссылок: ' + list.length);
  }
});