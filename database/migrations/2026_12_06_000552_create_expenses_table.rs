use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("expenses", |table| {
            table.id();
            table.string("description");
            table.decimal("amount", 10, 2);
            table.string("category");
            table.date("expense_date");
            table.string("notes").nullable();
            table.timestamps();
        })
        .await
}
