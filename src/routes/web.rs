use laravel::http::middleware::PreventRequestForgery;
use laravel::prelude::*;

use crate::http::handlers::welcome;
use crate::http::handlers::expenses;

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);

    route.get("/expenses", expenses::show);
    route.post("/expenses", expenses::store);
    route.patch("/expenses/edit/{expense}", expenses::update);
    route.delete("/expenses/{expense}", expenses::destroy);

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
