# Good tests

Read this file when you write or change a test. The examples are pseudocode.

A good test catches one specific break and survives a refactor. It reads like a line of the spec.

## Test behavior through the public interface

- Call the code the way a caller calls it. Do not call private methods.
- Check the result through the interface. Do not read the database or the internal state to check it.
- Name the test for the capability, not for the mechanism: "user can check out with a valid cart", not "checkout calls the payment service".
- Write one test for each behavior, not one test for each method. One method often has many behaviors.

```
// Good: checks the result through the interface
user = createUser(name: "Alice")
assert getUser(user.id).name == "Alice"

// Bad: reads the storage behind the interface
createUser(name: "Alice")
assert database.query("users where name = Alice") exists
```

A good test passes this check: you rename an internal function, and no test fails.

## Name the break

Before you write the test body, name the production change that makes the test fail.

- You cannot name one: test a behavior that a caller can see.
- Only an intentional decision makes it fail, such as a constant or the text of a message: the test is a change detector. Test the behavior that depends on the decision.
- Only a change to the source text makes it fail: run the code and check its effects.

```
// Change detector: fails on a redesign, misses the bug
assert MAX_RETRIES == 5

// Behavior: fails when the retry logic breaks
call fails each time
assert attempts == 5
```

## Get the expected value from outside the code

Write the expected value as a literal, a worked example, or a value from the spec. Do not compute it with the code under test or with its helpers. Then the test passes in all cases, and it cannot fail.

```
// Tautological: computes the expected value the same way as the code
expected = sum(item.price for item in items)
assert total(items) == expected

// Good: a known literal
assert total([10, 5]) == 15
```

## Use test doubles only at system boundaries

A system boundary is code that you do not own: an external API, the clock, random values, and sometimes the file system or the database.

- Do not replace your own modules or internal collaborators.
- Do not replace a type that you do not own. Wrap it in your own interface, and replace the wrapper.
- A double shows only your side of the contract. Each external service or library that you do not own needs one or more tests against a local copy or the real library.
- Choose the simplest double. In order of preference: the real code, a fake, a stub, a mock.
  - A fake is a working copy in memory, such as a fake database.
  - A stub returns fixed data.
  - A mock records the calls.
- Before you replace a method, list its side effects. Keep real the side effects that the test needs. Replace the slow or external part below them.
- Make the double return the full structure of the real data, not only the fields that the test reads.
- Check calls on a double only when the calls are the contract, such as "send one email".
- Do not assert that a double exists. That assertion checks the test, not the code.
- When the setup of the doubles is larger than the test, use an integration test with real components.

Inject a boundary dependency through a parameter. Do not create it inside the code under test.

```
// Easy to replace in a test
function charge(order, paymentClient)

// Hard to replace in a test
function charge(order)
  paymentClient = new PaymentClient(secretFromEnvironment)
```

## Keep test code out of production code

Do not add a method to a production class only for tests, such as a reset or a cleanup method. Put it in a test helper.

## Write each test so that it reads alone

- Test one concept in each test. If the name contains "and", split the test.
- Use three parts: arrange the inputs, act one time, assert the result.
- Prefer clear repeated setup to shared helpers that hide the inputs. Each test tells a full story.
- Make each test create and clean its own state. A test passes alone and in the suite.
- Make each test deterministic. Control the clock, random values, and order.
- For async work, wait for a condition or an event, with a timeout. Do not wait for a fixed time.
- Make a failure show the expected value and the actual value.

## Test your code, not the framework

Test the contract that your code makes: the route that you register, the query that you build, the payload that you send. Do not test that the framework works. When the framework surprised you, write one narrow test that names the assumption.

## The mutation check

At the end of the task, list the realistic mutations of the code that you touched. Each one must make one or more tests fail:

- A wrong constant or a wrong argument.
- A wrong branch, or a reversed condition.
- A missing state change or a missing side effect.
- An empty return or a default return.
- A missing check for zero, empty, null, malformed, or unauthorized input.

A mutation that no test catches shows a gap. Add a test for it, or record why the behavior needs no test.

## Warning signs

- The setup and the assertion use the same object, so they are always equal.
- The test fails only when the code crashes.
- The tests check only the happy path. No test covers a failure path.
- The assertion shows only that something ran or loaded, not that the rule holds.
- The test depends on a hardcoded ID or on the order of results.
- The test fails on each intentional change, but not on a real bug.
- A loop, a builder, or a helper hides the expected value.
- The test reads the source text of a file.
- The test checks a call count or a call order that is not part of the contract.
- The test exists for coverage, and it checks no result and no side effect.
- Only test files call a method.
- You cannot say why a double is necessary.
