const endpoints = {
  municipios: 'https://relatorioaps-prd.saude.gov.br/ibge/municipios',
  parcelas: 'https://relatorioaps-prd.saude.gov.br/data/parcelas',
  pagamento: 'https://relatorioaps-prd.saude.gov.br/financiamento/pagamento',
};

const el = {
  coUf: document.querySelector('#coUf'),
  coMunicipio: document.querySelector('#coMunicipio'),
  ano: document.querySelector('#ano'),
  mes: document.querySelector('#mes'),
  nuParcelaInicio: document.querySelector('#nuParcelaInicio'),
  nuParcelaFim: document.querySelector('#nuParcelaFim'),
  refreshBtn: document.querySelector('#refreshBtn'),
  loading: document.querySelector('#loading'),
  error: document.querySelector('#error'),
  parcelasJson: document.querySelector('#parcelasJson'),
  kpiTotalRegistros: document.querySelector('#kpiTotalRegistros'),
  kpiTotalValor: document.querySelector('#kpiTotalValor'),
  kpiParcelas: document.querySelector('#kpiParcelas'),
  resultTableHead: document.querySelector('#resultTable thead'),
  resultTableBody: document.querySelector('#resultTable tbody'),
};

function setLoading(isLoading) {
  el.loading.classList.toggle('hidden', !isLoading);
  el.refreshBtn.disabled = isLoading;
}

function setError(message = '') {
  el.error.textContent = message;
  el.error.classList.toggle('hidden', !message);
}

function toArray(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.content)) return payload.content;
  if (payload && Array.isArray(payload.data)) return payload.data;
  return [];
}

function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number(value || 0));
}

function findNumericAmount(record) {
  const possibleKeys = ['valor', 'vlPagamento', 'valorPagamento', 'valorTotal', 'valorParcela'];

  for (const key of possibleKeys) {
    if (record[key] !== undefined && !Number.isNaN(Number(record[key]))) {
      return Number(record[key]);
    }
  }

  return 0;
}

function renderTable(rows) {
  el.resultTableHead.innerHTML = '';
  el.resultTableBody.innerHTML = '';

  if (!rows.length) {
    el.resultTableHead.innerHTML = '<tr><th>Sem dados</th></tr>';
    el.resultTableBody.innerHTML = '<tr><td>Nenhum registro encontrado para os filtros.</td></tr>';
    return;
  }

  const columns = Array.from(
    rows.reduce((set, row) => {
      Object.keys(row || {}).forEach((key) => set.add(key));
      return set;
    }, new Set()),
  );

  const head = document.createElement('tr');
  columns.forEach((col) => {
    const th = document.createElement('th');
    th.textContent = col;
    head.appendChild(th);
  });
  el.resultTableHead.appendChild(head);

  rows.forEach((row) => {
    const tr = document.createElement('tr');
    columns.forEach((col) => {
      const td = document.createElement('td');
      const value = row[col];
      td.textContent = value === undefined || value === null ? '-' : String(value);
      tr.appendChild(td);
    });
    el.resultTableBody.appendChild(tr);
  });
}

async function fetchJson(url, params) {
  const query = new URLSearchParams(params).toString();
  const response = await fetch(`${url}?${query}`);

  if (!response.ok) {
    throw new Error(`Falha em ${url}: HTTP ${response.status}`);
  }

  return response.json();
}

async function loadMunicipios() {
  const coUf = el.coUf.value;
  const municipiosResponse = await fetchJson(endpoints.municipios, { coUf });
  const municipios = toArray(municipiosResponse);

  el.coMunicipio.innerHTML = '';

  municipios.forEach((municipio) => {
    const option = document.createElement('option');
    const coMunicipio = municipio.coMunicipio ?? municipio.codigo ?? municipio.id;
    const nome = municipio.noMunicipio ?? municipio.nome ?? `Município ${coMunicipio}`;
    option.value = coMunicipio;
    option.textContent = `${nome} (${coMunicipio})`;
    el.coMunicipio.appendChild(option);
  });

  if (!municipios.length) {
    const option = document.createElement('option');
    option.value = '';
    option.textContent = 'Nenhum município encontrado';
    el.coMunicipio.appendChild(option);
  }
}

async function loadDashboard() {
  setError('');
  setLoading(true);

  try {
    await loadMunicipios();

    const queryBase = {
      unidadeGeografica: 'MUNICIPIO',
      coUf: el.coUf.value,
      coMunicipio: el.coMunicipio.value,
      nuParcelaInicio: el.nuParcelaInicio.value,
      nuParcelaFim: el.nuParcelaFim.value,
      tipoRelatorio: 'AGRUPADO',
    };

    const [parcelasResponse, pagamentoResponse] = await Promise.all([
      fetchJson(endpoints.parcelas, {
        ano: el.ano.value,
        mes: el.mes.value,
      }),
      fetchJson(endpoints.pagamento, queryBase),
    ]);

    const parcelas = toArray(parcelasResponse);
    const pagamentos = toArray(pagamentoResponse);

    const total = pagamentos.reduce((acc, row) => acc + findNumericAmount(row), 0);

    el.kpiTotalRegistros.textContent = pagamentos.length.toString();
    el.kpiTotalValor.textContent = formatCurrency(total);
    el.kpiParcelas.textContent = parcelas.length.toString();

    el.parcelasJson.textContent = JSON.stringify(parcelasResponse, null, 2);
    renderTable(pagamentos);
  } catch (error) {
    setError(
      `${error.message}. Verifique CORS e disponibilidade da API no navegador (as APIs externas podem bloquear chamadas diretas locais).`,
    );
    renderTable([]);
  } finally {
    setLoading(false);
  }
}

el.coUf.addEventListener('change', loadDashboard);
el.refreshBtn.addEventListener('click', loadDashboard);

loadDashboard();
