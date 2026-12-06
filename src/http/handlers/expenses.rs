use laravel::inertia::{self, Page, props};
use laravel::numeric::Decimal;
use crate::models::expense::Expense;

pub async fn show() -> laravel::Result<Page> {
    let expenses = Expense::all().await?;
    let total_amount = expenses.iter()
        .map(
            |expense| expense.get_amount()
        ).sum::<Decimal>();
    let quantity = expenses.len();

    Ok(inertia::render(
        "Expenses",
        props! {
            expenses => expenses,
            total_amount => total_amount,
            quantity => quantity
        }
    ))
}
