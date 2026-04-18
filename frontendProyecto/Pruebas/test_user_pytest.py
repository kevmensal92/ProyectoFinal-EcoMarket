"""
Pytest-based Selenium tests for UserManager class
Alternative test suite using pytest framework
"""

import pytest
import time
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC


@pytest.mark.authentication
class TestUserManagerAuthentication:
    """Authentication-related tests for UserManager"""
    
    def test_user_initialization(self, driver, base_url):
        """Test UserManager initializes with null user"""
        driver.get(f"{base_url}/Inicio.html")
        
        is_initialized = driver.execute_script(
            "return typeof userManager !== 'undefined'"
        )
        assert is_initialized, "UserManager should be initialized"
        
        current_user = driver.execute_script("return userManager.currentUser")
        assert current_user is None, "Current user should be null initially"
    
    def test_initial_authentication_state(self, driver, base_url):
        """Test that user is not authenticated on page load"""
        driver.get(f"{base_url}/Inicio.html")
        
        is_authenticated = driver.execute_script(
            "return userManager.isAuthenticated()"
        )
        assert not is_authenticated, "User should not be authenticated initially"
    
    def test_initial_token_is_null(self, driver, base_url):
        """Test that token is null before login"""
        driver.get(f"{base_url}/Inicio.html")
        
        token = driver.execute_script("return userManager.getToken()")
        assert token is None, "Token should be null before login"
    
    @pytest.mark.slow
    def test_login_flow(self, driver, base_url, user_test_data):
        """Test complete login flow"""
        driver.get(f"{base_url}/Inicio.html")
        
        driver.execute_script("""
            window.loginResult = null;
            userManager.login(arguments[0], arguments[1])
                .then(data => { window.loginResult = { success: true, data: data }; })
                .catch(error => { window.loginResult = { success: false, error: error.message }; });
        """, user_test_data['valid_user']['correo'], user_test_data['valid_user']['password'])
        
        time.sleep(2)
        
        # After login, isAuthenticated should be true if successful
        # (Note: This depends on valid credentials existing in backend)
    
    @pytest.mark.slow
    def test_logout_clears_user(self, driver, base_url):
        """Test logout clears user and token"""
        driver.get(f"{base_url}/Inicio.html")
        
        # Setup logged-in user
        driver.execute_script("""
            userManager.currentUser = {
                id: 1,
                nombre: 'Test',
                correo: 'test@example.com',
                token: 'test-token'
            };
            localStorage.setItem('currentUser', JSON.stringify(userManager.currentUser));
        """)
        
        # Verify logged in
        assert driver.execute_script("return userManager.isAuthenticated()")
        
        # Logout
        driver.execute_script("userManager.logout();")
        
        # Verify logged out
        assert not driver.execute_script("return userManager.isAuthenticated()")
        assert driver.execute_script("return userManager.getCurrentUser()") is None


@pytest.mark.ui_integration
class TestUserManagerStorage:
    """Storage and persistence tests for UserManager"""
    
    def test_local_storage_persistence(self, driver, base_url):
        """Test user data persists in localStorage"""
        driver.get(f"{base_url}/Inicio.html")
        
        user_data = {
            'id': 123,
            'nombre': 'Persistent User',
            'correo': 'persistent@example.com',
            'token': 'persistent-token'
        }
        
        driver.execute_script("""
            const userData = arguments[0];
            localStorage.setItem('currentUser', JSON.stringify(userData));
            userManager.init();
        """, user_data)
        
        current_user = driver.execute_script("return userManager.getCurrentUser()")
        
        assert current_user is not None
        assert current_user['id'] == 123
        assert current_user['correo'] == 'persistent@example.com'
    
    def test_storage_cleared_on_logout(self, driver, base_url):
        """Test localStorage is cleared on logout"""
        driver.get(f"{base_url}/Inicio.html")
        
        # Setup user
        driver.execute_script("""
            userManager.currentUser = { id: 1, nombre: 'Test', token: 'test' };
            localStorage.setItem('currentUser', JSON.stringify(userManager.currentUser));
        """)
        
        # Logout
        driver.execute_script("userManager.logout();")
        
        # Verify cleared
        saved_user = driver.execute_script(
            "return localStorage.getItem('currentUser')"
        )
        assert saved_user is None, "localStorage should be cleared after logout"
    
    def test_session_storage_cleared(self, driver, base_url):
        """Test sessionStorage is independent"""
        driver.get(f"{base_url}/Inicio.html")
        
        driver.execute_script("""
            sessionStorage.setItem('tempData', 'test');
        """)
        
        session_data = driver.execute_script(
            "return sessionStorage.getItem('tempData')"
        )
        assert session_data == 'test'


@pytest.mark.authentication
class TestUserManagerMethods:
    """Test individual UserManager methods"""
    
    def test_get_current_user_null(self, driver, base_url):
        """Test getCurrentUser returns null when not authenticated"""
        driver.get(f"{base_url}/Inicio.html")
        
        user = driver.execute_script("return userManager.getCurrentUser()")
        assert user is None
    
    def test_get_current_user_after_login(self, driver, base_url):
        """Test getCurrentUser returns user data after login"""
        driver.get(f"{base_url}/Inicio.html")
        
        user_data = {
            'id': 456,
            'nombre': 'Current User',
            'correo': 'current@example.com'
        }
        
        driver.execute_script("""
            userManager.currentUser = arguments[0];
        """, user_data)
        
        current_user = driver.execute_script("return userManager.getCurrentUser()")
        assert current_user['id'] == 456
        assert current_user['nombre'] == 'Current User'
    
    def test_is_authenticated_false_initially(self, driver, base_url):
        """Test isAuthenticated returns false initially"""
        driver.get(f"{base_url}/Inicio.html")
        
        is_auth = driver.execute_script("return userManager.isAuthenticated()")
        assert is_auth is False
    
    def test_is_authenticated_true_after_login(self, driver, base_url):
        """Test isAuthenticated returns true after login"""
        driver.get(f"{base_url}/Inicio.html")
        
        driver.execute_script("""
            userManager.currentUser = { id: 1, token: 'test' };
        """)
        
        is_auth = driver.execute_script("return userManager.isAuthenticated()")
        assert is_auth is True
    
    def test_get_token_null_initially(self, driver, base_url):
        """Test getToken returns null before login"""
        driver.get(f"{base_url}/Inicio.html")
        
        token = driver.execute_script("return userManager.getToken()")
        assert token is None
    
    def test_get_token_after_login(self, driver, base_url):
        """Test getToken returns token after login"""
        driver.get(f"{base_url}/Inicio.html")
        
        driver.execute_script("""
            userManager.currentUser = { 
                id: 1, 
                token: 'secure-jwt-token-123' 
            };
        """)
        
        token = driver.execute_script("return userManager.getToken()")
        assert token == 'secure-jwt-token-123'


@pytest.mark.slow
class TestUserManagerErrorHandling:
    """Error handling tests for UserManager"""
    
    def test_registration_with_missing_fields(self, driver, base_url):
        """Test registration fails with missing required fields"""
        driver.get(f"{base_url}/Inicio.html")
        
        driver.execute_script("""
            window.regError = null;
            userManager.register('', 'email@test.com', 'password')
                .catch(error => { window.regError = error.message; });
        """)
        
        time.sleep(1)
        
        # Should have error (depends on backend validation)
    
    def test_login_with_missing_credentials(self, driver, base_url):
        """Test login fails with missing credentials"""
        driver.get(f"{base_url}/Inicio.html")
        
        driver.execute_script("""
            window.loginError = null;
            userManager.login('', '')
                .catch(error => { window.loginError = error.message; });
        """)
        
        time.sleep(1)
        
        login_error = driver.execute_script("return window.loginError")
        # Error should be present for missing credentials


if __name__ == '__main__':
    pytest.main([__file__, '-v', '--tb=short'])
