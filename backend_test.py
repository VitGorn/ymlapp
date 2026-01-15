#!/usr/bin/env python3
"""
YML Control Web API Backend Testing
Tests all API endpoints for the YML Control web application
"""

import requests
import sys
import json
from datetime import datetime

class YMLControlAPITester:
    def __init__(self, base_url="https://yml-web-convert.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_base = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []
        self.passed_tests = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            self.passed_tests.append(name)
            print(f"✅ {name} - PASSED")
        else:
            self.failed_tests.append({"test": name, "details": details})
            print(f"❌ {name} - FAILED: {details}")

    def test_health_endpoints(self):
        """Test basic health endpoints"""
        print("\n🔍 Testing Health Endpoints...")
        
        # Test root API endpoint
        try:
            response = requests.get(f"{self.api_base}/", timeout=10)
            success = response.status_code == 200 and "ok" in response.json().get("status", "")
            self.log_test("API Root Health Check", success, 
                         f"Status: {response.status_code}, Response: {response.text[:100]}")
        except Exception as e:
            self.log_test("API Root Health Check", False, str(e))

        # Test health endpoint
        try:
            response = requests.get(f"{self.api_base}/health", timeout=10)
            success = response.status_code == 200 and "healthy" in response.json().get("status", "")
            self.log_test("API Health Endpoint", success,
                         f"Status: {response.status_code}, Response: {response.text[:100]}")
        except Exception as e:
            self.log_test("API Health Endpoint", False, str(e))

    def test_check_email_endpoint(self):
        """Test email checking functionality"""
        print("\n🔍 Testing Email Check Endpoint...")
        
        test_email = "test@example.com"
        
        try:
            response = requests.post(
                f"{self.api_base}/auth/check-email",
                json={"email": test_email},
                headers={"Content-Type": "application/json"},
                timeout=15
            )
            
            if response.status_code == 200:
                data = response.json()
                # Check if response has required fields
                has_required_fields = "ok" in data
                if has_required_fields and data.get("ok") == 1:
                    # Should have isNew and isActivatedUser fields for valid response
                    has_user_fields = "isNew" in data and "isActivatedUser" in data
                    self.log_test("Check Email API Response Structure", has_user_fields,
                                 f"Response: {json.dumps(data, indent=2)}")
                else:
                    self.log_test("Check Email API Response", False,
                                 f"API returned ok=0 or missing ok field: {json.dumps(data, indent=2)}")
            else:
                self.log_test("Check Email API", False,
                             f"HTTP {response.status_code}: {response.text}")
                
        except Exception as e:
            self.log_test("Check Email API", False, str(e))

    def test_login_endpoint(self):
        """Test login functionality"""
        print("\n🔍 Testing Login Endpoint...")
        
        test_data = {
            "email": "test@example.com",
            "password": "testpass123",
            "code": "",
            "name": "Test User"
        }
        
        try:
            response = requests.post(
                f"{self.api_base}/auth/login",
                json=test_data,
                headers={"Content-Type": "application/json"},
                timeout=15
            )
            
            if response.status_code == 200:
                data = response.json()
                has_required_fields = "ok" in data
                self.log_test("Login API Response Structure", has_required_fields,
                             f"Response: {json.dumps(data, indent=2)}")
            else:
                self.log_test("Login API", False,
                             f"HTTP {response.status_code}: {response.text}")
                
        except Exception as e:
            self.log_test("Login API", False, str(e))

    def test_devices_endpoint_without_auth(self):
        """Test devices endpoint without authentication (should fail)"""
        print("\n🔍 Testing Devices Endpoint (No Auth)...")
        
        try:
            response = requests.get(f"{self.api_base}/devices", timeout=10)
            
            # Should return 422 for missing required authKey parameter
            success = response.status_code == 422
            self.log_test("Devices API Requires Auth", success,
                         f"Status: {response.status_code}, Expected: 422 (missing authKey)")
                
        except Exception as e:
            self.log_test("Devices API Requires Auth", False, str(e))

    def test_devices_endpoint_with_invalid_auth(self):
        """Test devices endpoint with invalid auth key"""
        print("\n🔍 Testing Devices Endpoint (Invalid Auth)...")
        
        try:
            response = requests.get(
                f"{self.api_base}/devices",
                params={"authKey": "invalid_auth_key_12345"},
                timeout=15
            )
            
            if response.status_code == 200:
                data = response.json()
                # Should return ok=0 for invalid auth
                success = data.get("ok") == 0
                self.log_test("Devices API Invalid Auth Handling", success,
                             f"Response: {json.dumps(data, indent=2)}")
            else:
                self.log_test("Devices API Invalid Auth", False,
                             f"HTTP {response.status_code}: {response.text}")
                
        except Exception as e:
            self.log_test("Devices API Invalid Auth", False, str(e))

    def test_cors_headers(self):
        """Test CORS configuration"""
        print("\n🔍 Testing CORS Headers...")
        
        try:
            response = requests.options(f"{self.api_base}/", timeout=10)
            
            cors_headers = [
                'Access-Control-Allow-Origin',
                'Access-Control-Allow-Methods',
                'Access-Control-Allow-Headers'
            ]
            
            has_cors = any(header in response.headers for header in cors_headers)
            self.log_test("CORS Headers Present", has_cors,
                         f"Headers: {dict(response.headers)}")
                
        except Exception as e:
            self.log_test("CORS Headers", False, str(e))

    def test_request_activation_endpoint(self):
        """Test activation request endpoint"""
        print("\n🔍 Testing Request Activation Endpoint...")
        
        try:
            response = requests.post(
                f"{self.api_base}/auth/request-activation",
                json={"email": "test@example.com"},
                headers={"Content-Type": "application/json"},
                timeout=15
            )
            
            if response.status_code == 200:
                data = response.json()
                has_required_fields = "ok" in data
                self.log_test("Request Activation API", has_required_fields,
                             f"Response: {json.dumps(data, indent=2)}")
            else:
                self.log_test("Request Activation API", False,
                             f"HTTP {response.status_code}: {response.text}")
                
        except Exception as e:
            self.log_test("Request Activation API", False, str(e))

    def run_all_tests(self):
        """Run all backend tests"""
        print("🚀 Starting YML Control Backend API Tests")
        print(f"📍 Testing against: {self.base_url}")
        print("=" * 60)
        
        # Run all test categories
        self.test_health_endpoints()
        self.test_check_email_endpoint()
        self.test_login_endpoint()
        self.test_devices_endpoint_without_auth()
        self.test_devices_endpoint_with_invalid_auth()
        self.test_request_activation_endpoint()
        self.test_cors_headers()
        
        # Print summary
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        print(f"Total Tests: {self.tests_run}")
        print(f"Passed: {self.tests_passed}")
        print(f"Failed: {len(self.failed_tests)}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        
        if self.failed_tests:
            print("\n❌ FAILED TESTS:")
            for test in self.failed_tests:
                print(f"  • {test['test']}: {test['details']}")
        
        if self.passed_tests:
            print("\n✅ PASSED TESTS:")
            for test in self.passed_tests:
                print(f"  • {test}")
        
        return self.tests_passed == self.tests_run

def main():
    """Main test runner"""
    tester = YMLControlAPITester()
    success = tester.run_all_tests()
    
    # Return appropriate exit code
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())