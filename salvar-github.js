/* URL pública da implantação Apps Script. O token GitHub fica somente no servidor. */
(() => {
  const WEB_APP_URL = ''; // Cole aqui a URL terminada em /exec.
  const groups = ['bombeiros','engenheiros','defesa-civil','meteorologistas','energia'];
  const group = location.pathname.split('/').pop().replace(/^editar-/, '').replace(/\.html$/, '');
  if (!groups.includes(group)) return;
  const field = document.getElementById('editor');
  const toolbar = document.querySelector('.editor-buttons');
  const statusEl = document.getElementById('status');
  const button = document.createElement('button');
  button.type = 'button'; button.textContent = '☁ Salvar no repositório'; button.className = 'download-btn';
  button.disabled = true; toolbar.prepend(button);
  const note = document.createElement('p');
  note.textContent = 'Salvar no repositório abre a confirmação de publicação. Seu rascunho local é mantido.';
  toolbar.after(note);
  let baseSha = null;
  const endpoint = 'https://api.github.com/repos/junduengenharia/vendaval-apresentacao/contents/' + group + '.html';
  const decode = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g,'')), c => c.charCodeAt(0)));
  async function loadRemote() {
    try {
      const response = await fetch(endpoint + '?ref=main&t=' + Date.now(), {cache:'no-store', headers:{Accept:'application/vnd.github+json'}});
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const file = await response.json(); baseSha = file.sha;
      let draft = null;
      try { draft = localStorage.getItem('vendaval-' + group + '-rascunho-v1'); } catch (_) {}
      if (draft === null) {
        field.value = decode(file.content);
        document.getElementById('preview').srcdoc = field.value;
        statusEl.textContent = 'Versão atual do repositório carregada.';
      } else {
        statusEl.textContent = 'Rascunho deste aparelho preservado. Confira antes de publicar: ele pode ser diferente da versão no GitHub.';
      }
      button.disabled = false;
    } catch (_) {
      statusEl.textContent = 'Não foi possível consultar a versão no GitHub. Você pode continuar editando e baixar o HTML. Reabra o editor para tentar a publicação novamente.';
    }
  }
  button.addEventListener('click', () => {
    if (!WEB_APP_URL) { alert('O professor ainda precisa configurar a URL de publicação em salvar-github.js. Seu rascunho continua no aparelho.'); return; }
    if (!baseSha || !field.value.trim()) return;
    if (new TextEncoder().encode(field.value).length > 180000) { alert('O HTML excede 180 KB. Use links para imagens em vez de colar imagens no código.'); return; }
    const form = document.createElement('form');
    form.method = 'POST'; form.action = WEB_APP_URL; form.target = '_blank'; form.acceptCharset = 'UTF-8';
    for (const [name,value] of Object.entries({group,html:field.value,sha:baseSha})) {
      const input = document.createElement('textarea');input.name = name;input.value = value;form.append(input);
    }
    form.hidden = true; document.body.append(form); form.submit(); form.remove();
    statusEl.textContent = 'Confirme na nova aba. Esta tela ainda não confirma a gravação. Após salvar, o GitHub Pages pode levar alguns minutos para atualizar. Ao voltar, reabra o editor antes de publicar novamente.';
  });
  loadRemote();
})();
