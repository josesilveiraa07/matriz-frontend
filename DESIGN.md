# Design system da Matriz

Ferramenta de trabalho para ferramentarias: clara, direta e sóbria. A única referência ao ofício é o desenho técnico (logo e telas de entrada).

## Tokens

Definidos em `app/globals.css`. Use as classes do Tailwind (`bg-surface`, `text-muted`), nunca cores soltas.

| Token | Uso |
| --- | --- |
| `canvas` / `surface` / `subtle` | fundo da página / cartões e campos / hover e desabilitado |
| `line` / `line-strong` | divisórias / bordas de campos e botões |
| `ink` / `muted` | texto principal / texto secundário |
| `accent` | ação principal, links e foco |
| `success`, `warning`, `danger` | somente para status, com o par `-soft` de fundo |
| `night-*` | barra lateral e painel das telas de entrada |

Raios: 4px (etiquetas), 6px (controles), 10px (cartões). Sombra só em cartões (`shadow-card`) e diálogos (`shadow-overlay`).

Tipografia: IBM Plex Sans no texto; IBM Plex Mono em CNPJ e cotas. Título de página `text-2xl`, título de cartão `text-base`, corpo `text-sm`.

## Componentes (`components/ui`)

- `Button`: `primary` (uma por tela), `secondary`, `ghost`, `danger` (confirmação), `danger-ghost` (ação destrutiva em lista). Tamanhos `sm`, `md`, `lg`.
- `Field` para Formik; `controlClasses` para inputs e selects avulsos.
- `PageHeader`, `Card`, `CardHeader`, `Badge`.
- `EmptyState`, `ErrorState`, `Loading`, `FormAlert`, `SuccessAlert`, `WarningAlert`, `Modal`.

Navegação e telas de entrada: `components/shell` (`NavShell`, `AuthLayout`).

## Regras

- Listas são linhas com divisórias, não uma grade de cartões.
- Movimento só na entrada da página (`animate-rise`), no diálogo e no indicador de carregamento.
- Texto em português simples, sem metáforas: o botão diz o que faz ("Entrar", "Cadastrar empresa").
