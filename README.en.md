# ExpenseLog

[Leia em Português](README.md)

A web application for recording and tracking expenses in Brazilian reais. Add, edit, and delete entries with a description, amount, category, date, and optional note. Search by description and filter the list by category and date. The dashboard shows total spending, the number of expenses, the category with the highest spending, and totals by category.

## Screenshots

### Expense dashboard

![Full ExpenseLog dashboard showing metrics, filters, the expense list, and a breakdown by category](resources/images/expense-dashboard.png)

### Adding an expense

![ExpenseLog dashboard with the New expense dialog open and the form fields visible](resources/images/expense-modal.png)

## Tech stack

- Rust and Laravel for Rust on the backend
- PostgreSQL for data storage
- Inertia, React, TypeScript, and Tailwind CSS for the user interface
- Vite Plus for frontend development and builds

## Local development

You’ll need the Laravel for Rust CLI (`laravel`), Rust 1.99 or later, a running PostgreSQL instance, and a supported Node.js version (22.18+ on the 22.x line, 24.11+ on the 24.x line, or 26 and later). [Laravel for Rust installation guide](https://laravel.com/rust/docs/installation)

For the initial setup, copy the example environment file.

```sh
cp .env.example .env
```

In `.env`, set `DATABASE_URL` to an existing PostgreSQL database you can access. Then generate the application key, run the migrations, and start the development environment.

```sh
laravel key:generate
laravel migrate
npm ci
laravel dev
```

The `laravel dev` command starts the Rust server, the queue worker, and Vite. Open the expense dashboard at [http://localhost:8000/expenses](http://localhost:8000/expenses).

### CLI commands

- `laravel route:list` lists the registered routes and their HTTP methods.
- `laravel list` shows the commands available in the application.

## Checks

```sh
cargo test
cargo clippy --all-targets
npm run types:check
npm run check
npm run build
```

## License

[MIT](LICENSE.md)
