# Good and Bad Tests

## Good Tests

**Integration-style**: Test through real interfaces, not mocks of internal parts.

```kotlin
// GOOD: Tests observable behavior
@Test
fun `user can checkout with valid cart`() = runTest {
    val cart = createCart().add(product)
    val result = checkout(cart, paymentMethod)
    assertEquals(OrderStatus.Confirmed, result.status)
}
```

Characteristics:

- Tests behavior users/callers care about
- Uses public API only
- Survives internal refactors
- Describes WHAT, not HOW
- One logical assertion per test

## Bad Tests

**Implementation-detail tests**: Coupled to internal structure.

```kotlin
// BAD: Tests implementation details
@Test
fun `checkout calls paymentGateway charge`() = runTest {
    val payments = mockk<PaymentGateway>(relaxed = true)
    checkout(cart, payments)
    coVerify { payments.charge(cart.total) }
}
```

Red flags:

- Mocking internal collaborators
- Testing private methods
- Asserting on call counts/order
- Test breaks when refactoring without behavior change
- Test name describes HOW not WHAT
- Verifying through external means instead of interface

```kotlin
// BAD: Bypasses interface to verify
@Test
fun `createUser writes a row`() = runTest {
    repository.createUser(name = "Alice")
    val rows = database.userQueries.selectByName("Alice").executeAsList()
    assertTrue(rows.isNotEmpty())
}

// GOOD: Verifies through interface
@Test
fun `createUser makes user retrievable`() = runTest {
    val user = repository.createUser(name = "Alice")
    assertEquals("Alice", repository.getUser(user.id).name)
}
```

**Tautological tests**: Expected value restates the implementation, so the test passes by construction.

```kotlin
// BAD: Expected value is recomputed the way the code computes it
@Test
fun `calculateTotal sums line items`() {
    val items = listOf(LineItem(price = 10), LineItem(price = 5))
    val expected = items.sumOf { it.price }
    assertEquals(expected, calculateTotal(items))
}

// GOOD: Expected value is an independent, known literal
@Test
fun `calculateTotal sums line items`() {
    assertEquals(15, calculateTotal(listOf(LineItem(price = 10), LineItem(price = 5))))
}
```
