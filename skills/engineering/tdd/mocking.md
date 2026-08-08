# When to Mock

Mock at **system boundaries** only:

- External APIs (payment, email, etc.)
- Databases (sometimes - prefer an in-memory driver)
- Time/randomness
- File system (sometimes)
- Platform capabilities behind `expect`/`actual` (location, biometrics, push, keychain)

Don't mock:

- Your own classes/modules
- Internal collaborators
- Anything you control

## Designing for Mockability

At system boundaries, design interfaces that are easy to mock:

**1. Use dependency injection**

Pass external dependencies in rather than creating them internally:

```kotlin
// Easy to mock
suspend fun processPayment(order: Order, payments: PaymentGateway) =
    payments.charge(order.total)

// Hard to mock
suspend fun processPayment(order: Order): ChargeResult {
    val payments = StripePaymentGateway(BuildKonfig.STRIPE_KEY)
    return payments.charge(order.total)
}
```

**2. Prefer SDK-style interfaces over generic fetchers**

Create specific functions for each external operation instead of one generic function with conditional logic:

```kotlin
// GOOD: Each operation is independently mockable
interface OrdersApi {
    suspend fun getUser(id: UserId): User
    suspend fun getOrders(userId: UserId): List<Order>
    suspend fun createOrder(draft: OrderDraft): Order
}

// BAD: Mocking requires conditional logic inside the mock
interface OrdersApi {
    suspend fun request(path: String, body: Any?): HttpResponse
}
```

The SDK approach means:
- Each mock returns one specific shape
- No conditional logic in test setup
- Easier to see which endpoints a test exercises
- A precise return type per operation, so there's no casting in the mock
