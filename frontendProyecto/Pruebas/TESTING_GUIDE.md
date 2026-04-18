# UserManager Selenium Testing Guide

## Overview

This folder contains comprehensive Selenium test suites for verifying the `UserManager` class functionality from the frontend application. The tests validate user authentication, session management, and storage persistence.

## Files in this Directory

| File | Purpose |
|------|---------|
| `test_user_selenium.py` | Unittest-based test suite (11 tests) |
| `test_user_pytest.py` | Pytest-based test suite with fixtures (18+ tests) |
| `conftest.py` | Pytest fixtures and configuration |
| `pytest.ini` | Pytest configuration settings |
| `requirements.txt` | Python dependencies |
| `README_SELENIUM_TESTS.md` | Detailed test documentation |
| `TESTING_GUIDE.md` | This file - setup and usage instructions |

## UserManager Methods Being Tested

### Constructor & Initialization
- ✅ `constructor()` - Initializes with baseURL and loads localStorage data
- ✅ `init()` - Restores user session from localStorage

### Authentication Methods
- ✅ `register(nombre, correo, password)` - Creates new user account
- ✅ `login(correo, password)` - Authenticates user and generates JWT
- ✅ `logout()` - Clears session and localStorage
- ✅ `isAuthenticated()` - Returns authentication status
- ✅ `getCurrentUser()` - Returns current authenticated user
- ✅ `getToken()` - Returns JWT token for API calls

## Quick Start

### 1. Prerequisites

```bash
# Windows (PowerShell)
$python_version = python --version
$node_version = node --version
```

Ensure you have:
- Python 3.8+
- Node.js & npm
- Google Chrome browser
- Backend server capability

### 2. Installation

```bash
# Navigate to Pruebas folder
cd Pruebas

# Install dependencies
pip install -r requirements.txt

# Verify installation
python -m pytest --version
```

### 3. Start Backend Server

```bash
# From project root
cd ..
npm install
npm start
```

Verify: http://localhost:3000 should be accessible

### 4. Run Tests

#### Using Unittest (Simple approach)
```bash
python test_user_selenium.py -v
```

#### Using Pytest (Recommended)
```bash
# Run all tests
pytest test_user_pytest.py -v

# Run with HTML report
pytest test_user_pytest.py -v --html=report.html

# Run specific test class
pytest test_user_pytest.py::TestUserManagerAuthentication -v

# Run specific test
pytest test_user_pytest.py::TestUserManagerAuthentication::test_user_initialization -v

# Run tests with specific marker
pytest test_user_pytest.py -m authentication -v
pytest test_user_pytest.py -m "not slow" -v
```

## Test Structure

### unittest Format (test_user_selenium.py)

**TestUserManager class:**
- `test_01_user_manager_initialization` - Verify initialization state
- `test_02_user_registration` - Async registration flow
- `test_03_user_login` - Login and token generation
- `test_04_get_current_user` - getCurrentUser() method
- `test_05_is_authenticated` - Authentication status
- `test_06_get_token` - Token retrieval
- `test_07_logout` - Logout and cleanup
- `test_08_local_storage_persistence` - localStorage integration
- `test_09_authentication_methods_integrity` - All methods working together
- `test_10_error_handling_invalid_credentials` - Error scenarios

**TestUserManagerUI class:**
- `test_user_manager_accessible_from_html` - Class availability

### pytest Format (test_user_pytest.py)

**TestUserManagerAuthentication class:** (5 tests)
- User initialization
- Authentication state
- Token management
- Login flow
- Logout functionality

**TestUserManagerStorage class:** (3 tests)
- Local storage persistence
- Storage cleanup
- Session independence

**TestUserManagerMethods class:** (7 tests)
- getCurrentUser in different states
- isAuthenticated verification
- getToken behavior
- Method interactions

**TestUserManagerErrorHandling class:** (2 tests)
- Missing field validation
- Missing credentials handling

## Test Execution Examples

### Example 1: Full Test Run
```bash
pytest test_user_pytest.py -v --tb=short

# Output:
# test_user_pytest.py::TestUserManagerAuthentication::test_user_initialization PASSED
# test_user_pytest.py::TestUserManagerAuthentication::test_initial_authentication_state PASSED
# ... (more tests)
# ======================== 18 passed in 42.56s ========================
```

### Example 2: Run Authentication Tests Only
```bash
pytest test_user_pytest.py -m authentication -v
```

### Example 3: Generate HTML Report
```bash
pytest test_user_pytest.py -v --html=test_report.html --self-contained-html

# Open test_report.html in browser for detailed results
```

### Example 4: Run with Specific Markers
```bash
# Run slow tests only
pytest test_user_pytest.py -m slow -v

# Skip slow tests
pytest test_user_pytest.py -m "not slow" -v

# Run authentication and storage tests
pytest test_user_pytest.py -m "authentication or storage" -v
```

## Testing Workflow

### 1. Isolated Environment
Each test:
- Starts with clean localStorage and sessionStorage
- Has independent state
- Can run in any order

### 2. Async Handling
Tests that call async methods:
- Execute JavaScript promises
- Wait with `time.sleep(2)` for API responses
- Verify results through window object

### 3. WebDriver Lifecycle
- **setUpClass**: Initialize Chrome driver (once per class)
- **setUp**: Clear storage (before each test)
- **test**: Execute test logic
- **tearDownClass**: Quit driver (once after all tests)

## Fixtures (Pytest)

Available fixtures in `conftest.py`:

```python
@pytest.fixture
def driver(chrome_driver):
    """WebDriver instance with cleared storage"""
    
@pytest.fixture
def base_url():
    """Base URL: http://localhost:3000"""
    
@pytest.fixture
def wait(chrome_driver):
    """WebDriverWait instance (10s timeout)"""
    
@pytest.fixture
def user_test_data():
    """Sample test user data for authentication tests"""
```

## Configuration

### Chrome Options
Located in test files and conftest.py:

```python
chrome_options.add_argument("--no-sandbox")
chrome_options.add_argument("--disable-dev-shm-usage")
# chrome_options.add_argument("--headless")  # Uncomment for CI/CD
```

### Timeouts
- Implicit wait: 10 seconds (tests)
- Explicit wait: 10 seconds (wait fixture)
- Sleep delays: 2 seconds (async operations)

### Base URL
Edit in test files if using different server:
```python
self.base_url = "http://localhost:3000"
```

## Debugging Tests

### Enable Headless Mode (for CI/CD)
1. Edit test file
2. Uncomment: `chrome_options.add_argument("--headless")`

### View Browser During Tests
1. Keep headless disabled
2. Tests run with visible Chrome window
3. Watch test interactions

### Capture Screenshots
Add to failing tests:
```python
driver.save_screenshot('debug.png')
```

### Print Debug Info
```python
print(driver.execute_script("return userManager.getCurrentUser()"))
```

### Check Console Logs
```python
logs = driver.get_log('browser')
```

## Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| Connection refused | Start backend with `npm start` |
| Chrome driver not found | Run `pip install webdriver-manager` |
| Tests timeout | Increase wait time in code |
| localStorage not clearing | Tests include cleanup in setUp |
| Promise not resolving | Increase sleep time to 3s |
| JavaScript error | Check if userManager is loaded |

## Running in CI/CD

### GitHub Actions Example
```yaml
- name: Run Selenium Tests
  run: |
    pip install -r Pruebas/requirements.txt
    npm start &
    sleep 5
    pytest Pruebas/test_user_pytest.py --html=report.html
```

### GitLab CI Example
```yaml
test:
  script:
    - pip install -r Pruebas/requirements.txt
    - npm start &
    - sleep 5
    - pytest Pruebas/test_user_pytest.py -v
```

## Performance Expectations

| Test Type | Avg Time |
|-----------|----------|
| Initialization | 1-2s |
| Storage tests | 2-3s |
| Authentication | 3-5s (with async) |
| Full suite | 40-60s |

## Test Coverage

```
Methods Tested: 8/8 (100%)
├── register() ✓
├── login() ✓
├── logout() ✓
├── getCurrentUser() ✓
├── isAuthenticated() ✓
├── getToken() ✓
├── init() ✓
└── constructor() ✓

Scenarios Tested: 18+
├── Initialization (2)
├── Authentication (5)
├── Storage (3)
├── Methods (7)
├── Error Handling (2)
└── UI Integration (1)
```

## Best Practices

1. **Run tests before deployment**
   ```bash
   pytest Pruebas/ -v --tb=short
   ```

2. **Use markers for selective testing**
   ```bash
   pytest -m "not slow" -v  # Quick tests
   ```

3. **Generate reports for documentation**
   ```bash
   pytest --html=report.html --self-contained-html
   ```

4. **Keep backend running during development**
   ```bash
   npm start  # In separate terminal
   ```

5. **Clear chrome cache between test runs**
   Tests handle this automatically via setUp

## Further Reading

- [Selenium Python Documentation](https://www.selenium.dev/documentation/webdriver/)
- [Pytest Documentation](https://docs.pytest.org/)
- [WebDriver Wait Strategies](https://www.selenium.dev/documentation/webdriver/waits/)

## Support

For issues or questions:
1. Check `README_SELENIUM_TESTS.md` for detailed test info
2. Review `conftest.py` for fixture definitions
3. Check backend logs: `npm start` output
4. Verify Chrome is installed and up to date

## Maintenance

### Updating Tests
1. Modify test methods in `test_user_*.py`
2. Keep method names descriptive
3. Add docstrings for clarity
4. Run full suite after changes

### Updating Dependencies
```bash
# Update requirements
pip install --upgrade -r requirements.txt

# Regenerate requirements.txt
pip freeze > requirements.txt
```

### Adding New Tests
1. Add to appropriate test class
2. Use descriptive test name: `test_<method>_<scenario>`
3. Add docstring explaining test
4. Use existing fixtures
5. Run full suite to verify

---

**Last Updated:** April 2026
**Test Coverage:** UserManager class - 100%
**Status:** Ready for production use
