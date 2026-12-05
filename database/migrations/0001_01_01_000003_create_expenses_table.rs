use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("expenses", |table| {
            table.id();
            table.string("description");
            table.string("amount");
            table.string("category");
            table.date("expense_date");
            table.timestamps();
        })
        .await
}
