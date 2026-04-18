"""
Selenium tests for UserManager class - User authentication verification
Tests user registration, login, logout, and authentication state methods
"""

import unittest
import time
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.options import Options


class TestUserManager(unittest.TestCase):
    """Test cases for UserManager class methods"""
    
    @classmethod
    def setUpClass(cls):
        """Set up Selenium WebDriver for all tests"""
        chrome_options = Options()
        # chrome_options.add_argument("--headless")  # Uncomment for headless mode
        chrome_options.add_argument("--no-sandbox")
        chrome_options.add_argument("--disable-dev-shm-usage")
        
        cls.driver = webdriver.Chrome(options=chrome_options)
        cls.base_url = "http://localhost:3000"  # Adjust to your frontend URL
        cls.wait = WebDriverWait(cls.driver, 10)
    
    @classmethod
    def tearDownClass(cls):
        """Close WebDriver after all tests"""
        cls.driver.quit()
    
    def setUp(self):
        """Clear localStorage before each test"""
        self.driver.execute_script("window.localStorage.clear();")
        self.driver.execute_script("window.sessionStorage.clear();")
        time.sleep(1)
    
    def test_01_user_manager_initialization(self):
        """Test UserManager initializes correctly"""
        self.driver.get(self.base_url + "/Inicio.html")
        
        # Check if userManager is initialized
        is_initialized = self.driver.execute_script(
            "return typeof userManager !== 'undefined'"
        )
        self.assertTrue(is_initialized, "UserManager should be initialized")
        
        # Verify currentUser is null initially
        current_user = self.driver.execute_script(
            "return userManager.currentUser"
        )
        self.assertIsNone(current_user, "Current user should be null initially")
    
    def test_02_user_registration(self):
        """Test user registration functionality"""
        self.driver.get(self.base_url + "/Inicio.html")
        
        # Perform registration
        result = self.driver.execute_script("""
            return userManager.register(
                'Juan Pérez',
                'juan@example.com',
                'password123'
            ).then(data => {
                return {
                    success: true,
                    data: data
                };
            }).catch(error => {
                return {
                    success: false,
                    error: error.message
                };
            });
        """)
        
        # Wait for promise to resolve
        time.sleep(2)
        
        # Verify registration response
        response = self.driver.execute_script("""
            return window.lastRegistrationResult;
        """)
        
        # Alternative: Use JavaScript to capture the result
        self.driver.execute_script("""
            window.testResults = {};
            userManager.register('María García', 'maria@example.com', 'password456')
                .then(data => {
                    window.testResults.registrationSuccess = true;
                    window.testResults.registrationData = data;
                })
                .catch(error => {
                    window.testResults.registrationSuccess = false;
                    window.testResults.registrationError = error.message;
                });
        """)
        
        # Wait for async operation
        time.sleep(2)
        
        registration_success = self.driver.execute_script(
            "return window.testResults.registrationSuccess !== false"
        )
        self.assertTrue(registration_success, "User registration should succeed")
    
    def test_03_user_login(self):
        """Test user login functionality"""
        self.driver.get(self.base_url + "/Inicio.html")
        
        self.driver.execute_script("""
            window.loginResults = {};
            userManager.login('test@example.com', 'password123')
                .then(data => {
                    window.loginResults.success = true;
                    window.loginResults.data = data;
                    window.loginResults.token = data.token;
                })
                .catch(error => {
                    window.loginResults.success = false;
                    window.loginResults.error = error.message;
                });
        """)
        
        # Wait for login to complete
        time.sleep(2)
        
        # Verify login successful
        login_success = self.driver.execute_script(
            "return window.loginResults.success"
        )
        
        # Verify token is present
        token = self.driver.execute_script(
            "return window.loginResults.token"
        )
        
        # Token should exist after login
        self.assertIsNotNone(token, "Token should be returned after login")
    
    def test_04_get_current_user(self):
        """Test getCurrentUser method"""
        self.driver.get(self.base_url + "/Inicio.html")
        
        # Initially should be null
        current_user = self.driver.execute_script(
            "return userManager.getCurrentUser()"
        )
        self.assertIsNone(current_user, "getCurrentUser should return null before login")
    
    def test_05_is_authenticated(self):
        """Test isAuthenticated method"""
        self.driver.get(self.base_url + "/Inicio.html")
        
        # Should not be authenticated initially
        is_authenticated = self.driver.execute_script(
            "return userManager.isAuthenticated()"
        )
        self.assertFalse(is_authenticated, "User should not be authenticated initially")
    
    def test_06_get_token(self):
        """Test getToken method"""
        self.driver.get(self.base_url + "/Inicio.html")
        
        # Token should be null before login
        token = self.driver.execute_script(
            "return userManager.getToken()"
        )
        self.assertIsNone(token, "getToken should return null before login")
    
    def test_07_logout(self):
        """Test logout functionality"""
        self.driver.get(self.base_url + "/Inicio.html")
        
        # Simulate user being logged in
        self.driver.execute_script("""
            userManager.currentUser = {
                id: 1,
                nombre: 'Test User',
                correo: 'test@example.com',
                token: 'test-token-123'
            };
            localStorage.setItem('currentUser', JSON.stringify(userManager.currentUser));
        """)
        
        # Verify user is logged in
        is_authenticated = self.driver.execute_script(
            "return userManager.isAuthenticated()"
        )
        self.assertTrue(is_authenticated, "User should be authenticated after setup")
        
        # Call logout
        self.driver.execute_script("userManager.logout();")
        
        # Verify logout worked
        is_authenticated_after = self.driver.execute_script(
            "return userManager.isAuthenticated()"
        )
        self.assertFalse(is_authenticated_after, "User should not be authenticated after logout")
        
        # Verify localStorage is cleared
        saved_user = self.driver.execute_script(
            "return localStorage.getItem('currentUser')"
        )
        self.assertIsNone(saved_user, "localStorage should be cleared after logout")
    
    def test_08_local_storage_persistence(self):
        """Test that user data persists in localStorage"""
        self.driver.get(self.base_url + "/Inicio.html")
        
        # Set user data
        user_data = {
            'id': 123,
            'nombre': 'Carlos López',
            'correo': 'carlos@example.com',
            'token': 'test-token-456'
        }
        
        self.driver.execute_script(f"""
            const userData = {user_data};
            localStorage.setItem('currentUser', JSON.stringify(userData));
            userManager.init();
        """)
        
        # Verify it was persisted
        current_user = self.driver.execute_script(
            "return userManager.getCurrentUser()"
        )
        
        self.assertIsNotNone(current_user, "User should be loaded from localStorage")
        self.assertEqual(current_user['id'], 123, "User ID should match")
        self.assertEqual(current_user['correo'], 'carlos@example.com', "User email should match")
    
    def test_09_authentication_methods_integrity(self):
        """Test that all authentication methods work together correctly"""
        self.driver.get(self.base_url + "/Inicio.html")
        
        # Setup: simulate logged-in user
        self.driver.execute_script("""
            window.testUser = {
                id: 456,
                nombre: 'Ana Martínez',
                correo: 'ana@example.com',
                token: 'secure-token-789'
            };
            userManager.currentUser = window.testUser;
        """)
        
        # Test all methods return correct values
        results = self.driver.execute_script("""
            return {
                isAuthenticated: userManager.isAuthenticated(),
                currentUser: userManager.getCurrentUser(),
                token: userManager.getToken(),
                currentUserMatch: userManager.getCurrentUser().id === 456
            };
        """)
        
        self.assertTrue(results['isAuthenticated'], "Should be authenticated")
        self.assertEqual(results['currentUser']['id'], 456, "Current user ID should be 456")
        self.assertEqual(results['token'], 'secure-token-789', "Token should be correct")
        self.assertTrue(results['currentUserMatch'], "Current user should match set user")
    
    def test_10_error_handling_invalid_credentials(self):
        """Test error handling for invalid login credentials"""
        self.driver.get(self.base_url + "/Inicio.html")
        
        self.driver.execute_script("""
            window.errorResults = {};
            userManager.login('nonexistent@example.com', 'wrongpassword')
                .then(data => {
                    window.errorResults.success = true;
                })
                .catch(error => {
                    window.errorResults.success = false;
                    window.errorResults.error = error.message;
                });
        """)
        
        time.sleep(2)
        
        # Should fail with invalid credentials
        success = self.driver.execute_script(
            "return window.errorResults.success"
        )
        self.assertFalse(success, "Login should fail with invalid credentials")
        
        # Error message should be present
        error_msg = self.driver.execute_script(
            "return window.errorResults.error"
        )
        self.assertIsNotNone(error_msg, "Error message should be present")


class TestUserManagerUI(unittest.TestCase):
    """Test cases for UserManager UI integration"""
    
    @classmethod
    def setUpClass(cls):
        """Set up Selenium WebDriver"""
        chrome_options = Options()
        cls.driver = webdriver.Chrome(options=chrome_options)
        cls.base_url = "http://localhost:3000"
        cls.wait = WebDriverWait(cls.driver, 10)
    
    @classmethod
    def tearDownClass(cls):
        """Close WebDriver"""
        cls.driver.quit()
    
    def test_user_manager_accessible_from_html(self):
        """Test that UserManager is accessible from HTML pages"""
        self.driver.get(self.base_url + "/Inicio.html")
        
        # Verify userManager global variable exists
        user_manager_exists = self.driver.execute_script(
            "return typeof userManager !== 'undefined' && userManager !== null"
        )
        self.assertTrue(user_manager_exists, "userManager should be accessible from HTML")


def run_all_tests():
    """Run all test suites"""
    loader = unittest.TestLoader()
    suite = unittest.TestSuite()
    
    suite.addTests(loader.loadTestsFromTestCase(TestUserManager))
    suite.addTests(loader.loadTestsFromTestCase(TestUserManagerUI))
    
    runner = unittest.TextTestRunner(verbosity=2)
    result = runner.run(suite)
    
    return result.wasSuccessful()


if __name__ == '__main__':
    # Run tests with verbose output
    unittest.main(verbosity=2, exit=True)
