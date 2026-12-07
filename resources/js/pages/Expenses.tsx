import { router } from '@inertiajs/react';
import { type FormEvent, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

const iconPaths = {
    wallet: 'M3 8l12-4 2 4M5 8h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Zm16 5h-5v4h5',
    search: 'm21 21-5-5m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
    plus: 'M12 5v14M5 12h14',
    list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
    tag: 'M21 4v8l-9 9a2 2 0 0 1-3 0l-6-6a2 2 0 0 1 0-3l9-9h8a1 1 0 0 1 1 1Zm-5 4h.01',
    calendar: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm2-2v4m10-4v4M3 10h18',
    save: 'M4 3h13l4 4v13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm3 0v6h10V3M7 21v-8h10v8',
    filter: 'M3 4h18l-7 8v6l-4 2v-8Z',
    edit: 'm14 6 4 4M4 20l1-5L16 4a2.8 2.8 0 0 1 4 4L9 19Z',
    trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
};

function Icon({ name, className = 'size-5' }: { name: keyof typeof iconPaths; className?: string }) {
    return (
        <svg
            aria-hidden="true"
            className={className}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d={iconPaths[name]} />
        </svg>
    );
}

const panel = 'min-w-0 rounded-2xl border border-slate-200 bg-white shadow-md shadow-slate-200/60';
const field =
    'min-h-10 w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-normal placeholder:text-slate-500';
const primary =
    'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2 font-semibold whitespace-nowrap text-white';

interface Expense {
    id: number;
    description: string;
    category: string;
    expense_date: string;
    amount: string;
    notes?: string | null;
}

interface Props {
    expenses: Expense[];
    total_amount: string;
    quantity: string;
    highest_category: string;
    total_by_category: Record<string, string | undefined>;
}

const formatted_currency = (value: string | number) =>
    new Intl.NumberFormat('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(Number(value));

function normalizeSearch(value: string) {
    return value.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
}

export default function Expenses({ expenses, total_amount, quantity, highest_category, total_by_category }: Props) {
    const expenseDialog = useRef<HTMLDialogElement>(null);
    const [expenseDate, setExpenseDate] = useState('');
    const expenseForm = useRef<HTMLFormElement>(null);
    const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState('');
    const [filters, setFilters] = useState({ search: '', category: '', date: '' });

    const search = normalizeSearch(filters.search);
    const filteredExpenses = expenses.filter(
        (expense) =>
            normalizeSearch(expense.description).includes(search) &&
            (!filters.category || expense.category === filters.category) &&
            (!filters.date || expense.expense_date === filters.date),
    );

    function applyFilters(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        setFilters({
            search: String(fields.get('search') ?? ''),
            category: String(fields.get('category') ?? ''),
            date: String(fields.get('date') ?? ''),
        });
    }

    const summary = [
        { label: 'Total do mês', value: `R$ ${formatted_currency(total_amount)}`, icon: 'wallet' },
        { label: 'Quantidade de despesas', value: quantity, icon: 'list' },
        { label: 'Maior categoria', value: highest_category, icon: 'tag' },
    ] as const;

    const categories = {
        Alimentação: {
            total: `${total_by_category['Alimentação'] ?? '0'}`,
            dot: 'bg-emerald-400',
            badge: 'bg-green-100 text-green-900',
        },
        Moradia: {
            total: `${total_by_category['Moradia'] ?? '0'}`,
            dot: 'bg-blue-500',
            badge: 'bg-blue-100 text-blue-950',
        },
        Transporte: {
            total: `${total_by_category['Transporte'] ?? '0'}`,
            dot: 'bg-yellow-400',
            badge: 'bg-amber-100 text-amber-950',
        },
        Lazer: {
            total: `${total_by_category['Lazer'] ?? '0'}`,
            dot: 'bg-violet-500',
            badge: 'bg-purple-100 text-purple-950',
        },
        Saúde: {
            total: `${total_by_category['Saúde'] ?? '0'}`,
            dot: 'bg-lime-500',
            badge: 'bg-lime-100 text-lime-950',
        },
        Outros: {
            total: `${total_by_category['Outros'] ?? '0'}`,
            dot: 'bg-slate-400',
            badge: 'bg-slate-100 text-slate-900',
        },
    };

    const categoryStyles = new Map(Object.entries(categories));

    const totalAmountMonth = Object.values(categories).reduce((acc, category) => acc + Number(category.total), 0);

    async function handleSave(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (saving) return;

        const form = event.currentTarget;
        const values = Object.fromEntries(new FormData(form));

        const amount = String(values.amount).replace(/\./g, '').replace(',', '.');

        if (!/^\d{1,8}\.\d{2}$/.test(amount) || !/[1-9]/.test(amount)) {
            setSaveError('Informe um valor entre R$ 0,01 e R$ 99.999.999,99.');
            return;
        }
        values.amount = amount;

        const URL = editingExpense ? `/expenses/edit/${editingExpense.id}` : '/expenses';

        setSaving(true);
        setSaveError('');
        try {
            const response = await fetch(URL, {
                method: editingExpense ? 'PATCH' : 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(values),
            });

            if (!response.ok) {
                setSaveError(`Não foi possível salvar a despesa.`);
                return;
            }

            handleCancel();
            router.reload();
        } catch {
            setSaveError('Falha na conexão ao salvar a despesa.');
        } finally {
            setSaving(false);
        }
    }

    function handleCancel() {
        expenseDialog.current?.close();
    }

    function openExpenseForm(expense: Expense | null) {
        expenseForm.current?.reset();
        flushSync(() => {
            setEditingExpense(expense);
            setExpenseDate(expense?.expense_date ?? new Date().toLocaleDateString('sv-SE'));
            setSaveError('');
        });
        expenseDialog.current?.showModal();
    }

    function deleteExpense(id: number) {
        fetch(`/expenses/${id}`, {
            method: 'DELETE',
        }).then(() => {
            window.location.reload();
        });
    }

    return (
        <div className="min-h-screen bg-slate-100 text-slate-900">
            <header className="border-b border-slate-200 bg-white">
                <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 px-4 py-3 min-[834px]:px-9 lg:px-12">
                    <div className="flex items-center gap-4">
                        <span className="grid size-11 shrink-0 place-items min-[834px]:size-13-center rounded-xl bg-blue-600 text-white">
                            <Icon name="wallet" className="size-9" />
                        </span>
                        <div>
                            <h1 className="text-2xl leading-tight min-[834px]:text-3xl font-extrabold tracking-tight">
                                ExpenseLog
                            </h1>
                            <p className="text-slate-600">Controle simples de despesas</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        className={primary + ' w-full min-[480px]:w-auto'}
                        onClick={() => openExpenseForm(null)}
                        disabled={saving}
                    >
                        <Icon name="plus" /> Nova despesa
                    </button>
                </div>
            </header>

            <main className="mx-auto grid max-w-[1600px] grid-cols-1 gap-4 px-4 py-4 min-[834px]:gap-6 min-[834px]:px-12 min-[834px]:py-6 lg:grid-cols-3">
                <dl className="grid gap-3 min-[640px]:grid-cols-3 min-[834px]:gap-5 lg:col-span-3">
                    {summary.map(({ label, value, icon }) => (
                        <div
                            key={label}
                            className={
                                panel +
                                ' flex items-center gap-3 p-4 min-[834px]:gap-5 min-[834px]:px-6 min-[834px]:py-5'
                            }
                        >
                            <span className="grid size-11 shrink-0 min-[834px]:size-16 place-items-center rounded-2xl bg-blue-50 text-blue-600">
                                <Icon name={icon} className="size-6 min-[834px]:size-8" />
                            </span>
                            <div className="min-w-0 wrap-anywhere">
                                <dt className="text-slate-600">{label}</dt>
                                <dd className="text-2xl font-extrabold tracking-tight xl:text-3xl">{value}</dd>
                            </div>
                        </div>
                    ))}
                </dl>

                <dialog
                    ref={expenseDialog}
                    aria-labelledby="expense-editor"
                    onCancel={(event) => {
                        if (saving) event.preventDefault();
                    }}
                    className={panel + ' fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl p-4 text-slate-900 backdrop:bg-slate-900/50 min-[834px]:p-6'}
                >
                    <h2 id="expense-editor" className="mb-3 text-2xl font-extrabold tracking-tight">
                        {editingExpense ? 'Editar despesa' : 'Adicionar despesa'}
                    </h2>
                    <form key={editingExpense?.id} id="expense-form" ref={expenseForm} onSubmit={handleSave}>
                        <fieldset
                            disabled={saving}
                            className="grid min-w-0 grid-cols-1 gap-x-6 gap-y-4 min-[600px]:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]"
                        >
                            <label className="grid min-w-0 grid-cols-1 gap-1 font-semibold">
                                Descrição
                                <input
                                    name="description"
                                    required
                                    maxLength={255}
                                    defaultValue={editingExpense?.description}
                                    className={field}
                                    placeholder="Ex.: Mercado, Uber..."
                                />
                            </label>
                            <label className="grid min-w-0 grid-cols-1 gap-1 font-semibold">
                                Valor
                                <span className="flex min-w-0 rounded-lg border border-slate-300">
                                    <span className="rounded-l-lg bg-slate-100 px-4 py-2 text-sm font-normal text-slate-600">
                                        R$
                                    </span>
                                    <input
                                        name="amount"
                                        required
                                        defaultValue={editingExpense ? formatted_currency(editingExpense.amount) : ''}
                                        inputMode="numeric"
                                        onChange={({ currentTarget }) => {
                                            const digits = currentTarget.value.replace(/\D/g, '');
                                            const padded = digits.replace(/^0+(?=\d)/, '').padStart(3, '0');
                                            const integer = padded.slice(0, -2).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
                                            currentTarget.value = digits ? `${integer},${padded.slice(-2)}` : '';
                                        }}
                                        placeholder="0,00"
                                        className="min-w-0 flex-1 rounded-r-lg px-3 py-2 text-sm font-normal"
                                    />
                                </span>
                            </label>
                            <label className="grid min-w-0 grid-cols-1 gap-1 font-semibold">
                                Categoria
                                <select name="category" required className={field} defaultValue={editingExpense?.category ?? ''}>
                                    <option value="" disabled>
                                        Selecione uma categoria
                                    </option>
                                    {editingExpense && !categoryStyles.has(editingExpense.category) && (
                                        <option>{editingExpense.category}</option>
                                    )}
                                    {Object.keys(categories).map((category) => (
                                        <option key={category}>{category}</option>
                                    ))}
                                </select>
                            </label>
                            <label className="grid min-w-0 grid-cols-1 gap-1 font-semibold">
                                Data
                                <span className="relative">
                                    <Icon
                                        name="calendar"
                                        className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-slate-500"
                                    />
                                    <input
                                        type="date"
                                        name="expense_date"
                                        required
                                        value={expenseDate}
                                        onChange={(event) => setExpenseDate(event.target.value)}
                                        placeholder="dd/mm/aaaa"
                                        className={field + ' pl-10'}
                                    />
                                </span>
                            </label>
                            <label className="grid min-w-0 grid-cols-1 gap-1 min-[600px]:col-span-2">
                                <span>
                                    <strong className="font-semibold">Observação</strong> (opcional)
                                </span>
                                <textarea
                                    name="notes"
                                    defaultValue={editingExpense?.notes ?? ''}
                                    rows={2}
                                    placeholder="Adicione uma observação..."
                                    className={field + ' min-h-18'}
                                />
                            </label>
                        </fieldset>
                    </form>
                    <div className="mt-5 flex flex-wrap gap-4">
                        <button type="submit" form="expense-form" disabled={saving} className={primary + ' px-7'}>
                            <Icon name="save" /> {saving ? 'Salvando...' : 'Salvar'}
                        </button>
                        <button
                            type="button"
                            onClick={handleCancel}
                            disabled={saving}
                            className="rounded-lg bg-slate-100 px-8 py-2 font-semibold"
                        >
                            Cancelar
                        </button>
                    </div>
                    {saveError && (
                        <p role="alert" className="mt-3 text-sm text-red-700">
                            {saveError}
                        </p>
                    )}
                </dialog>

                <section
                    aria-labelledby="expense-list"
                    className={panel + ' p-4 min-[834px]:px-5 min-[834px]:pt-3 min-[834px]:pb-5 lg:col-span-2'}
                >
                    <h2 id="expense-list" className="mb-4 text-2xl font-extrabold tracking-tight">
                        Lista de despesas
                    </h2>
                    <form
                        onSubmit={applyFilters}
                        className="mb-4 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 min-[834px]:grid-cols-[minmax(0,1.4fr)_minmax(0,0.85fr)_minmax(0,1fr)_auto]"
                    >
                        <div className="relative">
                            <Icon
                                name="search"
                                className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-slate-500"
                            />
                            <input
                                type="search"
                                name="search"
                                value={filters.search}
                                onChange={(event) => {
                                    const search = event.target.value;
                                    setFilters((current) => ({ ...current, search }));
                                }}
                                aria-label="Buscar na lista de despesas"
                                placeholder="Buscar por descrição"
                                className={field + ' pl-10'}
                            />
                        </div>
                        <select name="category" aria-label="Filtrar por categoria" defaultValue="" className={field}>
                            <option value="">Categoria</option>
                            {Object.keys(categories).map((category) => (
                                <option key={category}>{category}</option>
                            ))}
                        </select>
                        <input type="date" name="date" aria-label="Filtrar por data" className={field} />
                        <button type="submit" className={primary}>
                            <Icon name="filter" /> Filtrar
                        </button>
                    </form>
                    <div className="overflow-x-auto">
                        <table
                            role="table"
                            aria-labelledby="expense-list"
                            className="w-full text-left text-sm max-[834px]:block min-[834px]:min-w-[560px]"
                        >
                            <thead role="rowgroup" className="bg-slate-100 max-[834px]:sr-only">
                                <tr role="row">
                                    <th role="columnheader" scope="col" className="rounded-l-lg px-3 py-2">
                                        Descrição
                                    </th>
                                    <th role="columnheader" scope="col" className="px-3 py-2">
                                        Categoria
                                    </th>
                                    <th role="columnheader" scope="col" className="px-3 py-2">
                                        Data
                                    </th>
                                    <th role="columnheader" scope="col" className="px-3 py-2">
                                        Valor
                                    </th>
                                    <th role="columnheader" scope="col" className="rounded-r-lg px-3 py-2 text-center">
                                        Ações
                                    </th>
                                </tr>
                            </thead>
                            <tbody role="rowgroup" className="max-[834px]:grid max-[834px]:gap-3">
                                {filteredExpenses.length === 0 && (
                                    <tr role="row">
                                        <td
                                            role="cell"
                                            colSpan={5}
                                            className="px-3 py-6 text-center text-slate-500 max-[834px]:block"
                                        >
                                            Nenhuma despesa encontrada.
                                        </td>
                                    </tr>
                                )}
                                {filteredExpenses.map((expense) => {
                                    const { id, description, category, expense_date, amount } = expense;
                                    const [year, month, day] = expense_date.split('-');

                                    return (
                                        <tr
                                            role="row"
                                            key={id}
                                            className="border-slate-200 max-[834px]:grid max-[834px]:grid-cols-2 max-[834px]:items-center max-[834px]:gap-2 max-[834px]:rounded-xl max-[834px]:border max-[834px]:p-3 min-[834px]:border-b"
                                        >
                                            <td
                                                role="cell"
                                                className="wrap-anywhere max-[834px]:col-span-2 max-[834px]:font-semibold min-[834px]:px-3 min-[834px]:py-2"
                                            >
                                                {description}
                                            </td>
                                            <td role="cell" className="min-[834px]:px-3 min-[834px]:py-2">
                                                <span
                                                    className={
                                                        'inline-block max-w-full rounded-full px-2.5 py-1 text-xs font-medium wrap-anywhere min-[834px]:px-4 ' +
                                                        (categoryStyles.get(category)?.badge ?? categories.Outros.badge)
                                                    }
                                                >
                                                    {category}
                                                </span>
                                            </td>
                                            <td
                                                role="cell"
                                                className="tabular-nums max-[834px]:text-right min-[834px]:px-3 min-[834px]:py-2"
                                            >
                                                <time dateTime={expense_date}>{`${day}/${month}/${year}`}</time>
                                            </td>
                                            <td
                                                role="cell"
                                                className="font-bold tabular-nums max-[834px]:wrap-anywhere min-[834px]:px-3 min-[834px]:py-2 min-[834px]:whitespace-nowrap"
                                            >
                                                R$ {formatted_currency(amount)}
                                            </td>
                                            <td role="cell" className="min-[834px]:px-3 min-[834px]:py-1.5">
                                                <div className="flex justify-end gap-2 min-[834px]:justify-center">
                                                    <button
                                                        type="button"
                                                        aria-label={'Editar ' + description}
                                                        onClick={() => openExpenseForm(expense)}
                                                        disabled={saving}
                                                        className="rounded-lg border border-blue-200 bg-blue-50 grid place-items-center px-2 py-1 text-blue-700 max-[834px]:size-11"
                                                    >
                                                        <Icon name="edit" className="size-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        aria-label={'Excluir ' + description}
                                                        className="rounded-lg border border-red-200 bg-red-50 grid place-items-center px-2 py-1 text-red-600 max-[834px]:size-11"
                                                        onClick={() => deleteExpense(id)}
                                                    >
                                                        <Icon name="trash" className="size-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section aria-labelledby="category-totals" className={panel + ' flex flex-col p-4 min-[834px]:p-5'}>
                    <h2 id="category-totals" className="mb-4 text-2xl font-extrabold tracking-tight">
                        Totais por categoria
                    </h2>
                    <dl className="divide-y divide-slate-200">
                        {Object.entries(categories).map(([category, { total, dot }]) => (
                            <div
                                key={category}
                                className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-2 py-3"
                            >
                                <dt className="flex items-center gap-2 min-[834px]:gap-4">
                                    <span className={'size-5 shrink-0 rounded-full ' + dot} />
                                    {category}
                                </dt>
                                <dd className="whitespace-nowrap tabular-nums">R$ {formatted_currency(total)}</dd>
                            </div>
                        ))}
                    </dl>
                    <dl className="mt-auto border-t border-slate-300 pt-4">
                        <div className="flex flex-wrap items-center justify-between gap-x-3 rounded-xl bg-blue-100 px-4 py-3 text-lg font-bold text-blue-950">
                            <dt>Total do mês</dt>
                            <dd className="text-blue-700">R$ {formatted_currency(totalAmountMonth)}</dd>
                        </div>
                    </dl>
                </section>
            </main>
        </div>
    );
}
