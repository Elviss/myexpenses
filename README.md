# ExpenseLog

[Read in English](README.en.md)

Aplicação web para registrar e acompanhar despesas em reais. Cadastre, edite e exclua lançamentos com descrição, valor, categoria, data e observação opcional. Busque por descrição e filtre a lista por categoria e data. O painel mostra o total registrado, a quantidade de despesas, a categoria com maior gasto e os totais por categoria.

## Telas de exemplo

### Painel de despesas

![Painel completo do ExpenseLog com indicadores, filtros, lista de despesas e resumo por categoria](resources/images/expense-dashboard.png)

### Cadastro de despesa

![Painel do ExpenseLog com o modal Nova despesa aberto e os campos do formulário de cadastro](resources/images/expense-modal.png)

## Tecnologias

- Rust e Laravel for Rust no backend
- PostgreSQL para persistência
- Inertia, React, TypeScript e Tailwind CSS na interface
- Vite Plus para desenvolvimento e build do frontend

## Desenvolvimento local

Tenha a CLI do Laravel for Rust (`laravel`), Rust 1.99 ou superior, PostgreSQL em execução e uma versão do Node.js compatível com o projeto (22 a partir da 22.18, 24 a partir da 24.11, ou 26 ou superior). [Guia de instalação do Laravel for Rust](https://laravel.com/rust/docs/installation)

Na primeira configuração, copie o arquivo de exemplo.

```sh
cp .env.example .env
```

No `.env`, ajuste `DATABASE_URL` para apontar para um banco PostgreSQL existente ao qual você tenha acesso. Em seguida, gere a chave da aplicação, aplique as migrações e inicie o ambiente de desenvolvimento.

```sh
laravel key:generate
laravel migrate
npm ci
laravel dev
```

O comando `laravel dev` inicia o servidor Rust, o worker de filas e o Vite. Abra o painel de despesas em [http://localhost:8000/expenses](http://localhost:8000/expenses).

### Comandos da CLI

- `laravel route:list` lista as rotas registradas e seus métodos HTTP.
- `laravel list` mostra os comandos disponíveis na aplicação.

## Verificações

```sh
cargo test
cargo clippy --all-targets
npm run types:check
npm run check
npm run build
```

## Licença

[MIT](LICENSE.md)
