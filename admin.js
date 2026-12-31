const login = document.querySelector('#admin-login');
const content = document.querySelector('#admin-content');
const editor = document.querySelector('#gift-editor');
const statusMessage = document.querySelector('#admin-status');
const giftList = document.querySelector('#admin-gifts');
const editorTitle = document.querySelector('#gift-editor-title');
const cancelEdit = document.querySelector('#cancel-edit');
const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const rememberedAccess = 'convite-presentes-admin';
let editingId;

function rememberAccess(active) {
  try {
    if (active) localStorage.setItem(rememberedAccess, '1');
    else localStorage.removeItem(rememberedAccess);
  } catch {
    // O painel ainda funciona na aba quando o navegador bloqueia o armazenamento.
  }
}

function hasRememberedAccess() {
  try {
    return localStorage.getItem(rememberedAccess) === '1';
  } catch {
    return false;
  }
}
function showLogin() {
  content.hidden = true;
  login.hidden = false;
  resetEditor();
  giftList.replaceChildren();
}

function resetEditor() {
  editingId = undefined;
  editor.reset();
  editorTitle.textContent = 'Adicionar presente';
  cancelEdit.hidden = true;
}

function startEdit(gift) {
  editingId = gift.id;
  editorTitle.textContent = 'Editar presente';
  for (const field of ['name', 'description', 'estimatedPrice', 'storeUrl']) {
    editor.elements.namedItem(field).value = gift[field] ?? '';
  }
  cancelEdit.hidden = false;
  editor.elements.namedItem('name').focus();
}

function action(label, giftName, callback) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'back-top admin-plain-button';
  button.textContent = label;
  button.setAttribute('aria-label', `${label}: ${giftName}`);
  button.addEventListener('click', callback);
  return button;
}

async function updateList() {
  const gifts = await giftDatabase.list();
  giftList.replaceChildren();
  for (const gift of gifts) {
    const item = document.createElement('li');
    const name = document.createElement('strong');
    name.textContent = `${gift.name} · ${currency.format(gift.estimatedPrice)}`;
    const actions = document.createElement('div');
    actions.className = 'admin-actions';
    actions.append(
      action('Editar', gift.name, () => startEdit(gift)),
      action('Remover', gift.name, async (event) => {
        if (!window.confirm(`Remover “${gift.name}” da lista de presentes?`)) return;
        const button = event.currentTarget;
        button.disabled = true;
        try {
          await giftDatabase.remove(gift.id);
          if (editingId === gift.id) resetEditor();
          await updateList();
          statusMessage.textContent = 'Presente removido.';
        } catch (error) {
          statusMessage.textContent = error.message;
        } finally {
          button.disabled = false;
        }
      }),
    );
    item.append(name, actions);
    giftList.append(item);
  }
  if (!gifts.length) {
    const empty = document.createElement('li');
    empty.textContent = 'Ainda não há presentes cadastrados.';
    giftList.append(empty);
  }
}

async function showPanel() {
  login.hidden = true;
  content.hidden = false;
  await updateList();
  statusMessage.textContent = '';
}

login.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = event.submitter;
  button.disabled = true;
  try {
    const body = Object.fromEntries(new FormData(login));
    if (body.username !== 'admin' || body.password !== '22052027') {
      throw new Error('Usuário ou senha inválidos.');
    }
    rememberAccess(true);
    login.elements.password.value = '';
    await showPanel();
  } catch (error) {
    statusMessage.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});

editor.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = event.submitter;
  button.disabled = true;
  const id = editingId;
  try {
    const body = Object.fromEntries(new FormData(editor));
    if (!['name', 'description', 'estimatedPrice', 'storeUrl'].every((field) => body[field]?.trim())) {
      throw new Error('Preencha o nome, a descrição, o valor e o link da loja.');
    }
    body.estimatedPrice = Number(body.estimatedPrice);
    await giftDatabase.save(body, id);
    resetEditor();
    await updateList();
    statusMessage.textContent = id ? 'Presente atualizado.' : 'Presente adicionado.';
  } catch (error) {
    statusMessage.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});

cancelEdit.addEventListener('click', resetEditor);
document.querySelector('#admin-logout').addEventListener('click', () => {
  rememberAccess(false);
  showLogin();
  statusMessage.textContent = 'Sessão encerrada.';
});

if (hasRememberedAccess()) {
  showPanel().catch((error) => { statusMessage.textContent = error.message; });
} else {
  showLogin();
  statusMessage.textContent = '';
}
