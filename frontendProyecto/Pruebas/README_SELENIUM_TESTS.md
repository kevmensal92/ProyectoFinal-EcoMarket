# Selenium Tests for UserManager Class

## Overview
This directory contains comprehensive Selenium tests for verifying the `UserManager` class methods from the frontend user authentication system.

## Test Coverage

### TestUserManager Class
Tests core UserManager functionality:

1. **test_01_user_manager_initialization** - Verifies UserManager initializes correctly with null currentUser
2. **test_02_user_registration** - Tests user registration functionality via API
3. **test_03_user_login** - Tests login process and token generation
4. **test_04_get_current_user** - Verifies getCurrentUser() method behavior
5. **test_05_is_authenticated** - Tests isAuthenticated() authentication state checking
6. **test_06_get_token** - Verifies getToken() retrieval for authenticated requests
7. **test_07_logout** - Tests logout functionality and localStorage cleanup
8. **test_08_local_storage_persistence** - Verifies user data persists in localStorage
9. **test_09_authentication_methods_integrity** - Tests all auth methods working together
10. **test_10_error_handling_invalid_credentials** - Tests error handling for invalid login

### TestUserManagerUI Class
Tests UI integration:

1. **test_user_manager_accessible_from_html** - Verifies UserManager is accessible from HTML pages

## Methods Verified

- `constructor()` - Initializes UserManager with baseURL and localStorage data
- `init()` - Loads user from localStorage if exists
- `register(nombre, correo, password)` - Creates new user account
- `login(correo, password)` - Authenticates user and generates JWT token
- `logout()` - Clears user session and localStorage
- `getCurrentUser()` - Returns current authenticated user
- `isAuthenticated()` - Checks if user is logged in
- `getToken()` - Retrieves JWT token for API requests

## Prerequisites

1. Python 3.8 or higher
2. npm/Node.js (for running backend server)
3. Google Chrome browser installed
4. Backend server running on http://localhost:3000
5. Frontend accessible at http://localhost:3000

## Installation

1. Install Python dependencies:
```bash
pip install -r requirements.txt
```

2. Ensure the backend server is running:
```bash
cd ..
npm install
npm start
```

3. Verify frontend is accessible:
```
http://localhost:3000
```

## Running Tests

### Run all tests:
```bash
python test_user_selenium.py
```

### Run specific test class:
```bash
python -m unittest Pruebas.test_user_selenium.TestUserManager
```

### Run specific test:
```bash
python -m unittest Pruebas.test_user_selenium.TestUserManager.test_01_user_manager_initialization
```

### Run tests with verbose output:
```bash
python -m unittest Pruebas.test_user_selenium -v
```

### Run in headless mode:
Edit the test file and uncomment the headless option in `setUpClass`:
```python
chrome_options.add_argument("--headless")
```

## Test Configuration

- **Base URL**: http://localhost:3000 (edit in test file if different)
- **Wait Timeout**: 10 seconds (for element loading)
- **Chrome Options**: Includes sandbox disabled for compatibility

## Interpreting Results

### Success Output Example:
```
test_01_user_manager_initialization ... ok
test_02_user_registration ... ok
test_03_user_login ... ok
...
Ran 11 tests in 45.234s
OK
```

### Common Issues

1. **ConnectionRefusedError**: Backend server not running - Start it with `npm start`
2. **Chrome driver not found**: Install using `webdriver-manager` or download ChromeDriver
3. **Timeout errors**: Increase wait time in test file or check if frontend is responsive
4. **JavaScript execution errors**: Verify UserManager is loaded in HTML pages

## Notes

- Tests clear localStorage and sessionStorage before each test to ensure isolation
- Some tests use async/await patterns with setTimeout for promise resolution
- Tests require the backend API endpoints to be functional for full verification
- These tests verify frontend UserManager class behavior, not backend API directly

## Future Enhancements

- Add integration tests for cart functionality
- Add performance testing for authentication flow
- Add cross-browser testing (Firefox, Safari, Edge)
- Add visual regression testing
- Add mobile device testing

## Contact

For issues or questions about these tests, refer to the technical guidelines in `../docs/technical-guidelines.md`
