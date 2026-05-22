# Robô VIP — Somente GitHub Pages

Esta versão roda somente no GitHub:

- GitHub Pages hospeda o site.
- GitHub Actions gera os sinais em `data/signals.json`.
- O site lê `data/signals.json` e exibe as entradas em cards estilo Telegram.
- Não usa Node.js, Render, Railway ou VPS.

## Limitação importante

GitHub Pages é hospedagem estática. Ele não roda backend Node.js. Por isso, o robô automático roda pelo GitHub Actions em agenda, não por servidor permanente.

O workflow está configurado para rodar a cada 5 minutos:

```yaml
schedule:
  - cron: "*/5 * * * *"
```

## Como subir

1. Crie um repositório no GitHub.
2. Suba todos os arquivos desta pasta na raiz do repositório.
3. Vá em **Settings → Pages**.
4. Em **Build and deployment**, escolha:
   - Source: `Deploy from a branch`
   - Branch: `main`
   - Folder: `/root`
5. Vá em **Settings → Actions → General**.
6. Em **Workflow permissions**, marque:
   - `Read and write permissions`
7. Vá em **Actions**.
8. Clique no workflow **Gerar sinais do robô**.
9. Clique em **Run workflow**.

Depois abra o link do GitHub Pages no Safari do iPhone.

## Como editar os robôs

Edite:

```text
config/watchers.json
```

Exemplo:

```json
{
  "name": "[VIP] Robô Easy Futebol Virtual",
  "league": "Eurocopa",
  "market": "over15",
  "startHour": "00:00",
  "endHour": "23:59",
  "gameInterval": 3,
  "minStrength": 72,
  "maxPerRun": 1,
  "checks": 5
}
```

Mercados aceitos:

- `over15`
- `over25`
- `under35`
- `bttsYes`
- `bttsNo`
- `draw`

## Como atualizar placares manualmente

Edite:

```text
data/scores.csv
```

Formato:

```csv
liga,hora,casa,fora,placarFT,placarHT
Eurocopa,12:41,A,B,2x1,1x0
```

## Usar API externa autorizada

Crie secrets no GitHub:

- `SCORES_API_URL`
- `SCORES_API_TOKEN` opcional

O workflow vai tentar ler essa API antes de usar `data/scores.csv`.

## Instalar no iPhone

1. Abra o site do GitHub Pages no Safari.
2. Toque em Compartilhar.
3. Toque em **Adicionar à Tela de Início**.
