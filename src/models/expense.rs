use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;
use laravel::time::civil::Date;
use laravel::numeric::Decimal;

#[model]
pub struct Expense {
    pub id: u64,
    pub description: String,
    pub amount: Decimal,
    pub category: String,
    pub expense_date: Date,
    pub notes: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Option<Timestamp>,
}

#[factory(Expense)]
pub struct ExpenseFactory;

impl ExpenseFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Expense> {
        create!(Expense {
            description: fake.sentence(),
            amount: fake.decimal(1..=1000, 2),
            category: fake.word(),
            expense_date: laravel::now().date(),
            notes: Some(fake.sentence()),
        })
    }
}

impl Expense {
    pub(crate) fn get_amount(&self) -> &Decimal {
        &self.amount
    }
    pub(crate) fn get_category(&self) -> &String {
        &self.category
    }
}
