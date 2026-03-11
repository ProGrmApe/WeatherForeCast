---
name: controller-authz-tests
description: Generates and verifies .NET authorization unit tests for ASP.NET controller methods using xUnit [Theory] + [MemberData] with Permission IDs. Use when the user asks for controller authorization tests, permission-based access tests, HasPermission(ID) / Authorize attributes validation, or when adding MemberData-driven authorized vs unauthorized test cases.
---

# Controller authorization unit tests (Permission IDs)

## When to use this skill

Use this skill when writing or updating unit tests that validate **authorized vs unauthorized access** for ASP.NET controller methods based on **Permission IDs**, following the established `xUnit` `[Theory]` + `[MemberData]` pattern.

Trigger scenarios:

- User asks for controller authorization tests
- User asks for permission-based access tests
- User mentions `HasPermission(ID)` or `[Authorize]` attributes
- User wants `[MemberData]`-driven authorized vs unauthorized test cases

---

## Required test pattern

Always generate or update tests to follow this exact structure.

### 1) Data provider: `ControllerMethods`

- Define a public static data provider named **exactly**:
  - `public static IEnumerable<object[]> ControllerMethods`
- Each row must be:
  - `yield return new object[] { "MethodName", permissionId }`

Rules for `permissionId`:

- If the controller method only has `[Authorize]` (no explicit `HasPermission`):
  - Use `permissionId = 0`
- If the controller method has `[HasPermission(X)]`:
  - Use `permissionId = X` (must match the attribute value)

Example structure:

```csharp
public static IEnumerable<object[]> ControllerMethods
{
    get
    {
        yield return new object[] { "GetList", 1001 };
        yield return new object[] { "Create", 1002 };
        yield return new object[] { "Export", 0 }; // [Authorize] only
    }
}
```

### 2) Authorized user test

- Test name pattern:
  - `{ControllerName}_AuthorizedUser_ReturnNull`
- Use `[Theory]` + `[MemberData(nameof(ControllerMethods))]`
- Arrange:
  - Create `UserContext` with `permissionId.ToString()` as the permissions argument
- Act:
  - Call `CheckAttributeProperty.MockAuthorization(_controller, userContext, controllerMethod)`
- Assert:
  - `jsonResult` **must be `null`** for all rows (authorized user).

Template to follow:

```csharp
[Theory]
[MemberData(nameof(ControllerMethods))]
public void {ControllerName}_AuthorizedUser_ReturnNull(string controllerMethod, int permissionId)
{
    UserContext userContext = UserContextInitializer.ApplyUserContext(1, 1, 1, permissionId.ToString());
    JsonResult jsonResult = CheckAttributeProperty.MockAuthorization(_controller, userContext, controllerMethod);
    Assert.Null(jsonResult);
}
```

### 3) Unauthorized user test

- Test name pattern:
  - `{ControllerName}_UnauthorizedUser_ReturnExpectedResult`
- Use `[Theory]` + `[MemberData(nameof(ControllerMethods))]`
- Arrange:
  - Create `UserContext` with an **empty permissions string** `""`
- Act:
  - Call `CheckAttributeProperty.MockAuthorization(_controller, userContext, controllerMethod)`
- Assert:
  - If `permissionId == 0` (only `[Authorize]` on method): expect `null`
  - Else (method has `[HasPermission(ID)]`):
    - `jsonResult` **must not be null**
    - `jsonResult.Value` **must equal** the Chinese error message:
      - `您已經被登出<br/>您沒有此權限`

Template to follow:

```csharp
[Theory]
[MemberData(nameof(ControllerMethods))]
public void {ControllerName}_UnauthorizedUser_ReturnExpectedResult(string controllerMethod, int permissionId)
{
    UserContext userContext = UserContextInitializer.ApplyUserContext(1, 1, 1, "");
    JsonResult jsonResult = CheckAttributeProperty.MockAuthorization(_controller, userContext, controllerMethod);

    if (permissionId == 0)
    {
        Assert.Null(jsonResult);
        return;
    }

    Assert.NotNull(jsonResult);
    Assert.Equal("您已經被登出<br/>您沒有此權限", jsonResult.Value);
}
```

Implementation notes:

- Ensure `ControllerMethods` is in the same test class or is accessible to both tests
- Ensure the `_controller` field is initialized appropriately in the test class constructor or setup
- The method name string in `ControllerMethods` must match exactly what `MockAuthorization` expects

---

## Mandatory verification workflow (do not skip)

Before considering your test work complete, always run this workflow.

### 1) Build check

- From the solution or test project root, run:

```bash
dotnet build
```

- If the build fails:
  - Fix compilation errors in the tests or related files
  - Re-run `dotnet build` until it succeeds

### 2) Run targeted tests for the controller

- Run the specific controller test class by name:

```bash
dotnet test --filter Name={ControllerName}
```

- Replace `{ControllerName}` with the actual test class name filter used in the project (for example, `OrderControllerTests`).

### 3) If any test fails, self-correct

When tests fail, do **not** just tweak assertions blindly. Instead:

1. Inspect the **controller method attributes**:
   - If the method has `[HasPermission(X)]`:
     - Ensure the corresponding row in `ControllerMethods` uses `permissionId = X`
   - If the method only has `[Authorize]`:
     - Ensure the corresponding row in `ControllerMethods` uses `permissionId = 0`
2. Check for **method name mismatches**:
   - The string `"MethodName"` in `ControllerMethods` must match the actual controller method name used by `MockAuthorization`.
3. Update `ControllerMethods` to match the implementation:
   - Fix incorrect permission IDs
   - Fix incorrect method name strings
4. Re-run:

```bash
dotnet test --filter Name={ControllerName}
```

- Repeat this fix-and-rerun loop until **all affected tests pass**.

---

## Common pitfalls to avoid

- **Method name mismatch**
  - `ControllerMethods` uses `"MethodName"` strings that do not match the actual controller methods
  - Always cross-check against the controller definition and how `MockAuthorization` resolves methods

- **Wrong unauthorized permissions value**
  - Using `"0"` for unauthorized tests is incorrect
  - Unauthorized tests **must** use an **empty string** `""` for the permissions argument

- **Incorrect handling of `[Authorize]`-only methods**
  - For methods with only `[Authorize]` (no `HasPermission`):
    - `permissionId` in `ControllerMethods` must be `0`
    - Unauthorized tests for `permissionId == 0` must assert `Assert.Null(jsonResult)` (no error message)

- **Incorrect error message assertion**
  - For methods with `HasPermission(ID)`:
    - Assert exactly:
      - `Assert.Equal("您已經被登出<br/>您沒有此權限", jsonResult.Value);`
    - Do not change spacing, casing, or line breaks

---

## Quick checklist for this skill

Before finishing any controller authorization test work, quickly confirm:

- [ ] `ControllerMethods` exists and is named correctly
- [ ] Each `yield return new object[] { "MethodName", permissionId }` row uses the correct method name and permission ID
- [ ] Authorized test is `{ControllerName}_AuthorizedUser_ReturnNull` and always asserts `Assert.Null(jsonResult)`
- [ ] Unauthorized test is `{ControllerName}_UnauthorizedUser_ReturnExpectedResult` and:
  - [ ] Uses `""` (empty string) for permissions
  - [ ] Returns `null` when `permissionId == 0`
  - [ ] Returns the exact Chinese error message when `permissionId != 0`
- [ ] `dotnet build` passes
- [ ] `dotnet test --filter Name={ControllerName}` passes after any necessary self-corrections

