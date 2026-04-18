"""
Pytest configuration and fixtures for Selenium tests
Provides reusable fixtures for WebDriver initialization and test setup
"""

import pytest
import time
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.support.ui import WebDriverWait


@pytest.fixture(scope="session")
def chrome_driver():
    """Session-scoped fixture for Chrome WebDriver"""
    chrome_options = Options()
    # chrome_options.add_argument("--headless")  # Uncomment for headless mode
    chrome_options.add_argument("--no-sandbox")
    chrome_options.add_argument("--disable-dev-shm-usage")
    chrome_options.add_argument("--disable-blink-features=AutomationControlled")
    
    driver = webdriver.Chrome(options=chrome_options)
    driver.implicitly_wait(10)
    
    yield driver
    
    driver.quit()


@pytest.fixture
def driver(chrome_driver):
    """Function-scoped fixture that clears storage before each test"""
    # Clear storage
    chrome_driver.execute_script("window.localStorage.clear();")
    chrome_driver.execute_script("window.sessionStorage.clear();")
    time.sleep(0.5)
    
    yield chrome_driver
    
    # Cleanup after test
    time.sleep(0.5)


@pytest.fixture
def base_url():
    """Base URL for the application"""
    return "http://localhost:3000"


@pytest.fixture
def wait(chrome_driver):
    """WebDriverWait instance for explicit waits"""
    return WebDriverWait(chrome_driver, 10)


@pytest.fixture
def user_test_data():
    """Sample test user data"""
    return {
        'valid_user': {
            'nombre': 'Test User',
            'correo': 'test@example.com',
            'password': 'TestPassword123'
        },
        'invalid_credentials': {
            'correo': 'nonexistent@example.com',
            'password': 'WrongPassword'
        },
        'duplicate_user': {
            'nombre': 'Duplicate User',
            'correo': 'existing@example.com',
            'password': 'Password123'
        }
    }


def pytest_configure(config):
    """Configure pytest with custom markers"""
    config.addinivalue_line(
        "markers", "authentication: marks tests as authentication tests"
    )
    config.addinivalue_line(
        "markers", "ui_integration: marks tests as UI integration tests"
    )
    config.addinivalue_line(
        "markers", "slow: marks tests as slow running"
    )


# Hooks for test reporting
def pytest_runtest_logreport(report):
    """Log test results"""
    if report.when == "call":
        if report.outcome == "passed":
            print(f"\n✓ {report.nodeid} PASSED")
        elif report.outcome == "failed":
            print(f"\n✗ {report.nodeid} FAILED")
