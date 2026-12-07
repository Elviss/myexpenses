use std::collections::HashMap;
use laravel::http::StatusCode;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::time::civil::Date;
use laravel::validation::Valid;
use crate::models::expense::Expense;

#[laravel::input(fills = Expense)]
#[validate(anyone)]
pub struct StoreExpense {
    #[validate(required, max_length(255))]
    description: String,
    #[validate(required)]
    amount: Decimal,
    #[validate(required, one_of("Alimentação", "Transporte", "Moradia", "Lazer", "Saúde", "Outros"))]
    category: String,
    #[validate(required)]
    expense_date: Date,
    notes: Option<String>,
}

pub async fn show() -> laravel::Result<Page> {
    let expenses = Expense::all().await?;

    let total_amount = &expenses.iter()
        .map(
            |expense| expense.get_amount()
        ).sum::<Decimal>();

    let quantity = expenses.len();

    let mut total_by_category = HashMap::<&str, Decimal>::new();

    for expense in &expenses {
        *total_by_category
            .entry(expense.category.as_str())
            .or_default() += &expense.amount;
    }

    let highest_category = total_by_category
        .iter()
        .max_by(|(category_a, total_a), (category_b, total_b)| {
            total_a.cmp(total_b).then_with(|| category_b.cmp(category_a))
        })
        .map(|(&category, _)| category)
        .unwrap_or_default();

    Ok(inertia::render(
        "Expenses",
        props! {
            expenses => &expenses,
            total_amount => total_amount,
            quantity => quantity,
            highest_category => highest_category,
            total_by_category => total_by_category,
        }
    ))
}

pub async fn store(Valid(form): Valid<StoreExpense>) -> laravel::Result<StatusCode> {

    create!(Expense { ..form }).await?;

    Ok(StatusCode::CREATED)
}

pub async fn update(
    mut expense: Expense,
    Valid(form): Valid<StoreExpense>,
) -> laravel::Result<StatusCode> {
    update!(expense { ..form }).await?;

    Ok(StatusCode::NO_CONTENT)
}

pub async fn destroy(expense: Expense) -> laravel::Result<StatusCode> {
    expense.delete().await?;

    Ok(StatusCode::NO_CONTENT)
}
