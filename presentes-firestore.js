const giftDatabase = (() => {
  const projectId = 'casamento-2c1b8';
  const apiKey = 'AIzaSyCfCSwpG_bugTDR8XgH957Ypj62Q63zqyo';
  const collection = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/presentes`;

  async function request({ method = 'GET', id, fields, pageToken } = {}) {
    const url = new URL(id ? `${collection}/${encodeURIComponent(id)}` : collection);
    url.searchParams.set('key', apiKey);
    if (method === 'GET') url.searchParams.set('pageSize', '100');
    if (pageToken) url.searchParams.set('pageToken', pageToken);
    if (method === 'PATCH') url.searchParams.set('currentDocument.exists', 'true');
    let response;
    try {
      response = await fetch(url, {
        method,
        cache: 'no-store',
        headers: fields ? { 'Content-Type': 'application/json' } : undefined,
        body: fields ? JSON.stringify({ fields }) : undefined,
      });
    } catch {
      throw new Error('Não foi possível conectar ao Firestore.');
    }
    if (response.status === 403) throw new Error('O Firestore ainda não permite esta operação. Confira as regras da coleção presentes.');
    if (response.status === 404) throw new Error('O banco do Firestore ou o presente não foi encontrado.');
    if (!response.ok) throw new Error('O Firestore não conseguiu concluir a operação.');
    return response.status === 204 ? {} : response.json();
  }

  async function list() {
    const gifts = [];
    let pageToken;
    do {
      const result = await request({ pageToken });
      for (const document of result.documents ?? []) {
        const { name, description, estimatedPrice, storeUrl } = document.fields ?? {};
        gifts.push({
          id: document.name.split('/').at(-1),
          name: name?.stringValue ?? '',
          description: description?.stringValue ?? '',
          estimatedPrice: Number(estimatedPrice?.doubleValue ?? estimatedPrice?.integerValue ?? 0),
          storeUrl: storeUrl?.stringValue ?? '',
          createdAt: document.createTime ?? '',
        });
      }
      pageToken = result.nextPageToken;
    } while (pageToken);
    return gifts.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
  }

  function save(gift, id) {
    const name = gift.name.trim();
    const description = gift.description.trim();
    const storeUrl = gift.storeUrl.trim();
    const { estimatedPrice } = gift;
    if (!name || name.length > 80 || !description || description.length > 250) {
      throw new Error('Preencha o nome e a descrição dentro dos limites.');
    }
    if (!Number.isFinite(estimatedPrice) || estimatedPrice < 0 || estimatedPrice > 100000) {
      throw new Error('Informe um valor válido.');
    }
    let url;
    try { url = new URL(storeUrl); } catch {}
    if (url?.protocol !== 'https:' || url.username || url.password || storeUrl.length > 1000) {
      throw new Error('Informe um link de loja que comece com HTTPS.');
    }
    return request({ method: id ? 'PATCH' : 'POST', id, fields: {
      name: { stringValue: name },
      description: { stringValue: description },
      estimatedPrice: { doubleValue: Math.round(estimatedPrice * 100) / 100 },
      storeUrl: { stringValue: storeUrl },
    } });
  }

  return { list, save, remove: (id) => request({ method: 'DELETE', id }) };
})();
