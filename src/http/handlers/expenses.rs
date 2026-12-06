use std::collections::HashMap;
use laravel::inertia::{self, Page, props};
use laravel::numeric::Decimal;
use crate::models::expense::Expense;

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
