const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

function renderGifts(gifts) {
  for (const list of document.querySelectorAll('[data-gift-list]')) {
    list.replaceChildren();
    if (!gifts.length) {
      const empty = document.createElement('li');
      empty.textContent = 'Ainda não há presentes na lista.';
      list.append(empty);
      continue;
    }
    const limit = Number(list.dataset.limit) || gifts.length;
    for (const gift of gifts.slice(0, limit)) {
      const item = document.createElement('li');
      const title = document.createElement('h3');
      const description = document.createElement('p');
      const price = document.createElement('p');
      const storeLink = document.createElement('a');
      title.textContent = gift.name;
      description.textContent = gift.description;
      price.className = 'gift-price';
      price.textContent = `Cerca de ${currency.format(gift.estimatedPrice)}`;
      storeLink.className = 'button';
      const search = new URL('https://www.amazon.com.br/s');
      search.searchParams.set('k', gift.name);
      let storeUrl;
      try { storeUrl = new URL(gift.storeUrl); } catch {}
      const hasStoreLink = storeUrl?.protocol === 'https:' && !storeUrl.username && !storeUrl.password;
      storeLink.href = hasStoreLink ? storeUrl.href : search.href;
      storeLink.target = '_blank';
      storeLink.rel = 'noopener';
      storeLink.textContent = 'Ver na loja';
      storeLink.setAttribute('aria-label', `Ver na loja: ${gift.name} (${hasStoreLink ? '' : 'busca de exemplo, '}abre em nova aba)`);
      item.append(title, description, price, storeLink);
      list.append(item);
    }
  }
}

giftDatabase.list().then(renderGifts).catch(() => {
  for (const list of document.querySelectorAll('[data-gift-list]')) {
    const message = document.createElement('li');
    message.textContent = 'Não foi possível carregar a lista de presentes agora.';
    list.replaceChildren(message);
  }
});
