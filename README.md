# Dashboard Relatórios APS

Dashboard web simples (estático) para consumir os endpoints de municípios, parcelas e pagamentos do Relatório APS.

## Como executar

Como é uma aplicação estática, basta servir os arquivos em um servidor HTTP local:

```bash
python3 -m http.server 5173
```

Depois abra:

- http://localhost:5173

## Endpoints utilizados

- `https://relatorioaps-prd.saude.gov.br/ibge/municipios?coUf=13`
- `https://relatorioaps-prd.saude.gov.br/data/parcelas?ano=2026&mes=1`
- `https://relatorioaps-prd.saude.gov.br/financiamento/pagamento?unidadeGeografica=MUNICIPIO&coUf=13&coMunicipio=130002&nuParcelaInicio=202601&nuParcelaFim=202603&tipoRelatorio=AGRUPADO`

Também reaproveita os estilos/fontes oficiais informados.

## Observação

Dependendo da política de CORS dos serviços, o navegador pode bloquear chamadas diretas a esses domínios quando executado localmente. Nesse caso, coloque um backend/proxy intermediário.
