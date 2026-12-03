(() => {
  const editor = document.querySelector('[data-editorial]');
  if (!editor) return;

  const storageKey = 'izi-editorial-v1';
  const seed = JSON.parse(editor.querySelector('[data-editorial-seed]').textContent);
  const form = editor.querySelector('[data-editorial-form]');
  const fields = editor.querySelector('[data-editorial-fields]');
  const picker = editor.querySelector('[data-editorial-picker]');
  const status = editor.querySelector('[data-editorial-status]');
  const tabs = [...editor.querySelectorAll('[data-editorial-group]')];
  const preview = editor.querySelector('[data-editorial-preview-content]');
  const placeholder = editor.querySelector('[data-editorial-placeholder]');
  const previewNote = editor.querySelector('[data-editorial-preview-note]');
  const reference = editor.querySelector('[data-editorial-date]');
  const dateControl = editor.querySelector('[data-editorial-preview-date]');

  const assets = {
    'hero.webp': 'Aula coletiva',
    'community.webp': 'Comunidade IZI',
    'alto.webp': 'Alto de Pinheiros',
    'parque-10.webp': 'Parque 10 de Novembro',
    'djalma-institucional.webp': 'Equipamentos · imagem institucional',
    'group.webp': 'Aula de bike',
    'strength.webp': 'Musculação',
    'training.webp': 'Treino em grupo',
  };
  const states = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
  const unitStatus = { open: 'Aberta', pending: 'Abertura a confirmar', presale: 'Pré-venda' };
  const eventStatus = { pending: 'A confirmar', confirmed: 'Confirmado', archived: 'Edição anterior' };
  const faqLocations = { home: 'Home', plans: 'Planos', units: 'Unidades', events: 'Eventos', protocols: 'Protocolos', franchises: 'Franquias' };
  const pageTypes = { page: 'Página', landing: 'Landing page' };
  const slug = { key: 'slug', label: 'Slug', required: true, pattern: '[a-z0-9]+(?:-[a-z0-9]+)*', hint: 'Use letras minúsculas, números e hífens.' };
  const image = { key: 'image', label: 'Foto do acervo local', options: assets };
  const alt = { key: 'alt', label: 'Descrição da foto' };
  const cta = { key: 'cta', label: 'Texto do botão' };
  const destination = { key: 'destination', label: 'Destino do botão', hint: 'Use uma rota local ou um endereço HTTPS. A prévia não abre o link.' };
  const editorialFields = {
    units: [
      { key: 'title', label: 'Nome da unidade', required: true }, slug,
      { key: 'city', label: 'Cidade', required: true },
      { key: 'state', label: 'UF', required: true, options: Object.fromEntries(states.map(state => [state, state])) },
      { key: 'status', label: 'Situação', required: true, options: unitStatus },
      { key: 'address', label: 'Endereço' }, { key: 'hours', label: 'Horários', multiline: true },
      { key: 'summary', label: 'Resumo', required: true, multiline: true }, image, alt,
    ],
    campaigns: [
      { key: 'title', label: 'Título', required: true }, slug,
      { key: 'start', label: 'Início', type: 'date', required: true },
      { key: 'end', label: 'Fim', type: 'date', required: true },
      { key: 'summary', label: 'Mensagem', required: true, multiline: true }, image, alt,
      cta, destination, { key: 'terms', label: 'Condições e regulamento', multiline: true },
    ],
    events: [
      { key: 'title', label: 'Nome do evento', required: true }, slug,
      { key: 'status', label: 'Situação', required: true, options: eventStatus },
      { key: 'date', label: 'Data', type: 'date' },
      { key: 'venue', label: 'Local' }, { key: 'summary', label: 'Descrição', required: true, multiline: true },
      image, alt, cta, destination,
    ],
    plans: [
      { key: 'title', label: 'Nome do plano', required: true },
      { key: 'price', label: 'Preço em reais', pattern: '[0-9]+(?:,[0-9]{2})?', hint: 'Use 187 ou 0,27. Vazio aparece como “Sob consulta”.' },
      { key: 'period', label: 'Período ou recorrência' }, { key: 'offer', label: 'Selo da oferta' },
      { key: 'summary', label: 'Resumo', required: true, multiline: true },
      { key: 'terms', label: 'Condições e pagamento', multiline: true },
      { key: 'benefits', label: 'Benefícios', multiline: true, hint: 'Informe um benefício por linha.' },
      { key: 'commitment', label: 'Permanência' },
    ],
    faq: [
      { key: 'title', label: 'Pergunta', required: true },
      { key: 'location', label: 'Seção', required: true, options: faqLocations },
      { key: 'answer', label: 'Resposta', required: true, multiline: true },
    ],
    pages: [
      { key: 'title', label: 'Título', required: true }, slug,
      { key: 'type', label: 'Tipo', required: true, options: pageTypes },
      { key: 'summary', label: 'Introdução', required: true, multiline: true },
      { key: 'body', label: 'Conteúdo', multiline: true }, image, alt, cta, destination,
      { key: 'seoTitle', label: 'Título para busca', max: 70 },
      { key: 'seoDescription', label: 'Descrição para busca', max: 160 },
    ],
  };

  function readDrafts() {
    let saved;
    try {
      saved = JSON.parse(localStorage.getItem(storageKey));
    } catch {
      status.textContent = 'O rascunho armazenado não pôde ser lido. Os exemplos iniciais estão disponíveis.';
    }
    return Object.fromEntries(Object.entries(editorialFields).map(([category, schema]) => {
      const entries = saved?.version === 1 && Array.isArray(saved.records?.[category])
        ? saved.records[category]
        : seed[category];
      const records = entries.filter(item => item && typeof item.id === 'string').map(item => ({
        id: item.id,
        ...Object.fromEntries(schema.map(({ key }) => [key, typeof item[key] === 'string' ? item[key] : ''])),
      }));
      return [category, records];
    }));
  }

  let records = readDrafts();
  let category = 'units';
  let selected = '';
  let previewRecord = null;

  function element(tag, value) {
    const node = document.createElement(tag);
    if (value !== undefined) node.textContent = value;
    return node;
  }

  function option(value, label) {
    const item = element('option', label);
    item.value = value;
    return item;
  }

  function renderField({ key, label, options, type, multiline, required, pattern, hint, max }, record) {
    const field = element('div');
    field.className = multiline ? 'editorial-field editorial-field--wide' : 'editorial-field';
    const id = 'editorial-field-' + key;
    const title = element('label', label);
    title.htmlFor = id;
    const control = element(options ? 'select' : multiline ? 'textarea' : 'input');
    control.id = id;
    control.name = key;
    control.required = Boolean(required);
    if (options) {
      control.append(option('', required ? 'Selecione' : 'Nenhum'), ...Object.entries(options).map(([value, text]) => option(value, text)));
    } else {
      control.maxLength = max || (multiline ? 2000 : 160);
      if (multiline) control.rows = 3;
      else control.type = type || 'text';
    }
    if (pattern) control.pattern = pattern;
    if (key === 'price') control.inputMode = 'decimal';
    control.value = record[key] ?? '';
    field.append(title, control);
    if (hint) {
      const note = element('small', hint);
      note.id = id + '-hint';
      control.setAttribute('aria-describedby', note.id);
      field.append(note);
    }
    return field;
  }

  function closePreview() {
    previewRecord = null;
    placeholder.hidden = false;
    dateControl.hidden = true;
    previewNote.hidden = true;
    preview.replaceChildren();
  }

  function selectRecord(id) {
    selected = id;
    const record = records[category].find(item => item.id === selected) ?? {};
    picker.replaceChildren(
      option('', 'Novo rascunho'),
      ...records[category].map(item => option(item.id, item.title || 'Rascunho sem título')),
    );
    picker.value = selected;
    fields.replaceChildren(...editorialFields[category].map(field => renderField(field, record)));
    closePreview();
  }

  function selectCategory(next) {
    category = next;
    for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.editorialGroup === category));
    editor.querySelector('[data-editorial-heading]').textContent =
      tabs.find(tab => tab.dataset.editorialGroup === category).textContent;
    selectRecord(records[category][0]?.id ?? '');
  }

  function validDestination(value) {
    if (/[\\\s]/.test(value)) return false;
    if (/^(?:#|\.\/|\/(?!\/))/.test(value)) return true;
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && !url.username && !url.password;
    } catch {
      return false;
    }
  }

  function readForm() {
    const data = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
    const control = name => form.elements.namedItem(name);
    for (const field of editorialFields[category]) {
      if (field.required && !data[field.key]) control(field.key).setCustomValidity('Preencha este campo.');
    }
    if (data.slug && records[category].some(item => item.id !== selected && item.slug === data.slug)) {
      control('slug').setCustomValidity('Este slug já está em uso neste tipo de conteúdo.');
    }
    if (data.start && data.end && Date.parse(data.end) < Date.parse(data.start)) {
      control('end').setCustomValidity('O fim da campanha deve ser igual ou posterior ao início.');
    }
    if (category === 'events' && data.status === 'confirmed' && !data.date) {
      control('date').setCustomValidity('Informe a data do evento confirmado.');
    }
    if (data.image && !data.alt) control('alt').setCustomValidity('Descreva a foto escolhida.');
    if (data.destination && !validDestination(data.destination)) {
      control('destination').setCustomValidity('Use uma rota local ou um endereço HTTPS válido.');
    }
    if (data.cta && !data.destination) control('destination').setCustomValidity('Informe o destino do botão.');
    if (data.destination && !data.cta) control('cta').setCustomValidity('Informe o texto do botão.');
    return form.reportValidity() ? data : null;
  }

  const todayInSaoPaulo = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date());
  const displayDate = date => date.split('-').reverse().join('/');

  function renderPreview() {
    const data = previewRecord;
    if (!data) return;

    const card = element('article');
    card.className = 'editorial-preview-card';
    const copy = element('div');
    copy.className = 'editorial-preview-copy';
    const heading = (value, label) => copy.append(element('p', label), element('h3', value));
    const line = value => { if (value) copy.append(element('p', value)); };
    const list = value => {
      const lines = (value ?? '').split('\n').map(item => item.trim()).filter(Boolean);
      if (!lines.length) return;
      const items = element('ul');
      items.append(...lines.map(item => element('li', item)));
      copy.append(items);
    };
    const addCTA = () => {
      if (!data.cta) return;
      const marker = element('span', data.cta);
      marker.className = 'editorial-preview-cta';
      copy.append(marker);
    };

    const referenceTime = reference.valueAsNumber;
    const campaignActive = category === 'campaigns' && Date.parse(data.start) <= referenceTime && referenceTime <= Date.parse(data.end);
    if (data.image && Object.hasOwn(assets, data.image) && (category !== 'campaigns' || campaignActive)) {
      const photo = element('img');
      photo.src = (document.body.dataset.siteRoot || './') + 'assets/' + data.image;
      photo.alt = data.alt ?? '';
      card.append(photo);
    }
    if (category === 'units') {
      heading(data.title, unitStatus[data.status]);
      line([data.city, data.state].filter(Boolean).join(' · '));
      line(data.summary);
      line(data.address);
      list(data.hours);
    }
    if (category === 'campaigns') {
      if (campaignActive) {
        heading(data.title, 'Campanha ativa');
        line(data.summary);
        addCTA();
        line(data.terms);
      } else {
        const label = referenceTime < Date.parse(data.start) ? 'Campanha agendada' : 'Campanha expirada';
        heading('Treine no seu ritmo.', label);
        line('Nesta data, a abertura regular aparece no lugar da campanha.');
      }
      line('Vigência de ' + displayDate(data.start) + ' a ' + displayDate(data.end));
    }
    if (category === 'events') {
      heading(data.title, eventStatus[data.status]);
      line(data.date ? displayDate(data.date) : 'Data a confirmar');
      line(data.venue);
      line(data.summary);
      addCTA();
    }
    if (category === 'plans') {
      heading(data.title, data.offer || 'Planos IZI');
      line(data.price ? 'R$ ' + data.price + (data.period ? ' · ' + data.period : '') : 'Sob consulta');
      line(data.summary);
      list(data.benefits);
      line(data.terms);
      line(data.commitment);
    }
    if (category === 'faq') {
      line(faqLocations[data.location]);
      const block = element('details');
      block.open = true;
      block.append(element('summary', data.title), element('p', data.answer));
      copy.append(block);
    }
    if (category === 'pages') {
      heading(data.title, pageTypes[data.type]);
      line(data.summary);
      line(data.body);
      addCTA();
    }
    card.append(copy);
    preview.replaceChildren(card);
  }

  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      status.textContent = '';
      selectCategory(tab.dataset.editorialGroup);
    });
  }
  picker.addEventListener('change', () => {
    status.textContent = '';
    selectRecord(picker.value);
  });
  editor.querySelector('[data-editorial-new]').addEventListener('click', () => {
    status.textContent = '';
    selectRecord('');
    fields.querySelector('input, textarea, select').focus();
  });

  form.addEventListener('input', () => {
    for (const control of form.elements) control.setCustomValidity?.('');
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const draft = readForm();
    if (!draft) return;
    const id = selected || crypto.randomUUID();
    const entry = { id, ...draft };
    const entries = selected
      ? records[category].map(item => item.id === selected ? entry : item)
      : [...records[category], entry];
    const next = { ...records, [category]: entries };
    try {
      localStorage.setItem(storageKey, JSON.stringify({ version: 1, records: next }));
    } catch {
      status.textContent = 'O navegador não permitiu salvar. O conteúdo continua no formulário para revisão.';
      return;
    }
    records = next;
    selectRecord(id);
    status.textContent = 'Rascunho salvo neste navegador.';
  });

  editor.querySelector('[data-editorial-preview]').addEventListener('click', () => {
    const draft = readForm();
    if (!draft) return;
    previewRecord = draft;
    reference.value = todayInSaoPaulo();
    dateControl.hidden = category !== 'campaigns';
    placeholder.hidden = true;
    previewNote.hidden = false;
    renderPreview();
    const heading = editor.querySelector('#editorial-preview-title');
    heading.tabIndex = -1;
    heading.focus();
  });
  reference.addEventListener('change', () => {
    if (reference.reportValidity()) renderPreview();
  });

  selectCategory(category);
  editor.querySelector('[data-editorial-workspace]').hidden = false;
})();
