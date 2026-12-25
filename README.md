# 🎨 prototype-reskin-skill

> Recolor an approved design without redesigning it — and prove it.

An [`agentskills.io`](https://agentskills.io)-compatible skill for Claude Code, Cursor, Codex, Antigravity and other coding agents.

[Português](#-português)

---

## The problem

Ask an AI agent to *"just change the color palette"* of an approved prototype and you often get a redesign:

- the screen is rebuilt from the application code or from memory, so everything the agent did not write down gets reinvented (new cards, moved CTAs, different typography, another viewport);
- or an HTML page is rendered in a browser and its screenshot is pasted into the design file, leaving a single image layer;
- then the agent looks at its own result and reports that it kept "100% of the original structure".

The failure is in the process, not in the model: recoloring is treated as a creative task, and nobody checks the result objectively.

## The fix: a mechanical procedure + a deterministic gate

This skill makes a re-skin a **mechanical operation on a copy of the approved file**:

1. **Classify** the request (re-skin vs. evolution vs. redesign) and quote the user's words.
2. **Identify the approved base file** — never rebuild it from code or screenshots.
3. **Duplicate** it, so node ids survive.
4. **Map the palette** per mode (Light/Dark) and check WCAG contrast.
5. **Apply color only**: color variables → paint styles → remaining fills/strokes.
6. **Run the gate**: [`agent-standards design-diff`](https://github.com/ApenasGabs/agent-standards) compares base and copy and exits `0` only if nothing but color changed.
7. **Deliver** with the gate report and side-by-side screenshots; extra ideas go to a separate *Proposals* section.

```bash
npx -y github:ApenasGabs/agent-standards#v1.3.0 design-diff --base base.figcraft --head recolored.figcraft
```

(Runs straight from GitHub; no npm package is required.)

| Exit | Meaning |
| :---: | :--- |
| `0` | Only colors changed (fills, strokes, text color, backgrounds, color variables, paint styles). The skill delivers only with **0 warnings** (renames are warnings). |
| `1` | Something else changed (nodes, layout, text, fonts, images, non-color variables…), each finding listed with its node path |
| `2` | Invalid input |

## Install

```bash
npx skills add ApenasGabs/prototype-reskin-skill
```

Or as a Claude Code plugin:

```text
/plugin marketplace add ApenasGabs/prototype-reskin-skill
/plugin install prototype-reskin@prototype-reskin-skill
```

## Usage

Just ask for a color change on an existing design, for example:

> Change the palette of the approved Home prototype to blue/sapphire, keeping everything else.

The agent loads `prototype-reskin`, asks for the base file if it is not clear, recolors a duplicate and only reports success with `design-diff` exit `0`.

The gate currently reads FigCraft files (`.figcraft` or `document.json`). The procedure applies to any design tool; without an equivalent export-based comparison, the skill forbids claiming structural equality.

## Repository layout

```text
skills/prototype-reskin/SKILL.md   # the skill
.claude-plugin/marketplace.json    # Claude Code plugin marketplace
scripts/validate.mjs               # frontmatter + marketplace validation (CI)
test/validate.test.mjs             # tests for the validator
```

Run `npm run validate` and `npm test` locally.

---

## 🇧🇷 Português

Skill para **trocar só as cores** de um design aprovado, sem redesenhar.

Quando se pede a um agente "só troque a paleta", é comum ele recriar a tela a partir do código ou de um print e depois se autoaprovar. Esta skill transforma o re-skin em uma **operação mecânica**: identificar o arquivo base aprovado, **duplicar**, trocar apenas valores de cor (variables, styles de paint e fills/strokes) e só entregar quando o gate determinístico [`agent-standards design-diff`](https://github.com/ApenasGabs/agent-standards) sair com código `0` e sem avisos. Ideias extras (efeitos, toggles, selos) ficam numa seção de *Propostas*, sem serem aplicadas.

```bash
npx -y github:ApenasGabs/agent-standards#v1.3.0 design-diff --base base.figcraft --head recolorido.figcraft
```

| Saída | Significado |
| :---: | :--- |
| `0` | Só cores mudaram. A skill só entrega com **0 avisos** (renomear camadas gera aviso). |
| `1` | Algo além de cor mudou; cada achado vem com o caminho do nó. |
| `2` | Entrada inválida. |

Se o comando falhar sem escrever o `DESIGN_DIFF_REPORT.md`, o gate **não rodou**: o agente para e avisa, sem entregar.

### Instalação

```bash
npx skills add ApenasGabs/prototype-reskin-skill
```

Ou como plugin do Claude Code:

```text
/plugin marketplace add ApenasGabs/prototype-reskin-skill
/plugin install prototype-reskin@prototype-reskin-skill
```

### Uso

Peça uma troca de cor num design existente, por exemplo:

> Troque a paleta do protótipo aprovado da Home para azul/safira, mantendo todo o resto.

O agente carrega a `prototype-reskin`, pergunta qual é o arquivo base se não estiver claro, recolore uma cópia e só reporta sucesso com `design-diff` saindo `0`. Gatilhos reconhecidos incluem "trocar a paleta", "trocar as cores", "mudar o tema" e "só a cor".

## License

[MIT](./LICENSE)
