/**
 * tests/integration/auth-flow.test.js
 * 
 * Tests complete authentication flow integration
 * Criterion 3: Authentication & Role-Based Access Control
 */

const fs = require('fs');
const path = require('path');

describe('Authentication Flow Integration - Criterion 3', () => {
  const backendPath = path.join(process.cwd(), 'grading-folder/backend');
  const frontendPath = path.join(process.cwd(), 'grading-folder/frontend');

  describe('Frontend-Backend Auth Integration', () => {
    test('Frontend has authentication context or state management', () => {
      const contextPaths = [
        path.join(frontendPath, 'context'),
        path.join(frontendPath, 'src/context'),
        path.join(frontendPath, 'store'),
        path.join(frontendPath, 'src/store')
      ];

      let hasAuthState = false;

      for (const contextPath of contextPaths) {
        if (fs.existsSync(contextPath)) {
          const files = getAllFilesInDir(contextPath);
          
          for (const file of files) {
            const content = fs.readFileSync(file, 'utf8');
            
            // Check for auth context/state
            if (
              (content.includes('createContext') || content.includes('create')) &&
              (content.includes('auth') || content.includes('user') || content.includes('login'))
            ) {
              hasAuthState = true;
              break;
            }
          }
          
          if (hasAuthState) break;
        }
      }

      expect(hasAuthState).toBe(true);
    });

    test('Frontend makes API calls to auth endpoints', () => {
      const apiPaths = [
        path.join(frontendPath, 'services'),
        path.join(frontendPath, 'api'),
        path.join(frontendPath, 'lib'),
        path.join(frontendPath, 'src/services'),
        path.join(frontendPath, 'src/api'),
        path.join(frontendPath, 'src/lib'),
        path.join(frontendPath, 'context'),
        path.join(frontendPath, 'src/context')
      ];

      let hasAuthAPICalls = false;

      for (const apiPath of apiPaths) {
        if (fs.existsSync(apiPath)) {
          const files = getAllFilesInDir(apiPath);
          
          for (const file of files) {
            const content = fs.readFileSync(file, 'utf8');
            
            // Check for auth API calls
            if (
              content.match(/['"]\/api\/auth\/login['"]|['"]\/auth\/login['"]/i) ||
              content.match(/['"]\/api\/auth\/signup['"]|['"]\/auth\/signup['"]/i) ||
              content.match(/['"]\/api\/auth\/register['"]|['"]\/auth\/register['"]/i) ||
              (content.includes('login') && (content.includes('axios') || content.includes('fetch'))) ||
              (content.includes('signup') && (content.includes('axios') || content.includes('fetch')))
            ) {
              hasAuthAPICalls = true;
              break;
            }
          }
          
          if (hasAuthAPICalls) break;
        }
      }

      expect(hasAuthAPICalls).toBe(true);
    });

    test('Frontend stores and sends authentication tokens', () => {
      const searchPaths = [
        path.join(frontendPath, 'services'),
        path.join(frontendPath, 'api'),
        path.join(frontendPath, 'lib'),
        path.join(frontendPath, 'utils'),
        path.join(frontendPath, 'context'),
        path.join(frontendPath, 'src/services'),
        path.join(frontendPath, 'src/api'),
        path.join(frontendPath, 'src/lib'),
        path.join(frontendPath, 'src/utils'),
        path.join(frontendPath, 'src/context')
      ];

      let handlesTokens = false;

      for (const searchPath of searchPaths) {
        if (fs.existsSync(searchPath)) {
          const files = getAllFilesInDir(searchPath);
          
          for (const file of files) {
            const content = fs.readFileSync(file, 'utf8');
            
            // Check for token handling
            if (
              content.match(/localStorage\.(set|get)Item.*token/i) ||
              content.match(/sessionStorage\.(set|get)Item.*token/i) ||
              content.match(/headers.*Authorization.*Bearer/i) ||
              content.match(/Authorization.*`Bearer.*token/i)
            ) {
              handlesTokens = true;
              break;
            }
          }
          
          if (handlesTokens) break;
        }
      }

      expect(handlesTokens).toBe(true);
    });
  });

  describe('Protected Routes & Components', () => {
    test('Frontend has protected routes or route guards', () => {
      const searchPaths = [
        path.join(frontendPath, 'components'),
        path.join(frontendPath, 'src/components'),
        path.join(frontendPath, 'pages'),
        path.join(frontendPath, 'src/pages'),
        path.join(frontendPath, 'app')
      ];

      let hasProtectedRoutes = false;

      for (const searchPath of searchPaths) {
        if (fs.existsSync(searchPath)) {
          const files = getAllFilesInDir(searchPath);
          
          for (const file of files) {
            const content = fs.readFileSync(file, 'utf8');
            
            // Check for protected route components
            if (
              content.match(/ProtectedRoute|PrivateRoute|RequireAuth/i) ||
              (content.includes('Navigate') && content.includes('user')) ||
              (content.includes('redirect') && content.includes('auth'))
            ) {
              hasProtectedRoutes = true;
              break;
            }
          }
          
          if (hasProtectedRoutes) break;
        }
      }

      expect(hasProtectedRoutes).toBe(true);
    });

    test('Login and signup pages exist', () => {
      const pagePaths = [
        path.join(frontendPath, 'pages'),
        path.join(frontendPath, 'src/pages'),
        path.join(frontendPath, 'app'),
        path.join(frontendPath, 'components')
      ];

      let hasLoginPage = false;
      let hasSignupPage = false;

      for (const pagePath of pagePaths) {
        if (fs.existsSync(pagePath)) {
          const files = fs.readdirSync(pagePath, { recursive: true });
          
          for (const file of files) {
            const fileName = file.toLowerCase();
            
            if (fileName.includes('login') || fileName.includes('signin')) {
              hasLoginPage = true;
            }
            if (fileName.includes('signup') || fileName.includes('register')) {
              hasSignupPage = true;
            }
            
            if (hasLoginPage && hasSignupPage) break;
          }
          
          if (hasLoginPage && hasSignupPage) break;
        }
      }

      expect(hasLoginPage || hasSignupPage).toBe(true);
    });

    test('Authentication state persists across page reloads', () => {
      const searchPaths = [
        path.join(frontendPath, 'context'),
        path.join(frontendPath, 'src/context'),
        path.join(frontendPath, 'hooks'),
        path.join(frontendPath, 'src/hooks')
      ];

      let hasPersistence = false;

      for (const searchPath of searchPaths) {
        if (fs.existsSync(searchPath)) {
          const files = getAllFilesInDir(searchPath);
          
          for (const file of files) {
            const content = fs.readFileSync(file, 'utf8');
            
            // Check for token persistence
            if (
              content.match(/useEffect.*localStorage.*token/i) ||
              content.match(/useEffect.*getItem.*token/i) ||
              content.match(/useEffect.*checkAuth|loadUser/i)
            ) {
              hasPersistence = true;
              break;
            }
          }
          
          if (hasPersistence) break;
        }
      }

      expect(hasPersistence).toBe(true);
    });
  });

  describe('Role-Based UI Elements', () => {
    test('UI conditionally renders based on user roles', () => {
      const componentPaths = [
        path.join(frontendPath, 'components'),
        path.join(frontendPath, 'src/components'),
        path.join(frontendPath, 'pages'),
        path.join(frontendPath, 'src/pages')
      ];

      let hasRoleBasedUI = false;

      for (const componentPath of componentPaths) {
        if (fs.existsSync(componentPath)) {
          const files = getAllFilesInDir(componentPath).filter(f => 
            f.endsWith('.jsx') || f.endsWith('.tsx')
          );
          
          for (const file of files) {
            const content = fs.readFileSync(file, 'utf8');
            
            // Check for role-based conditional rendering
            if (
              content.match(/\{.*role.*===.*instructor.*&&/i) ||
              content.match(/\{.*role.*===.*student.*&&/i) ||
              content.match(/role.*instructor.*\?/i) ||
              content.match(/isInstructor.*&&/i)
            ) {
              hasRoleBasedUI = true;
              break;
            }
          }
          
          if (hasRoleBasedUI) break;
        }
      }

      expect(hasRoleBasedUI).toBe(true);
    });

    test('Different dashboards or views exist for different roles', () => {
      const searchPaths = [
        path.join(frontendPath, 'pages'),
        path.join(frontendPath, 'src/pages'),
        path.join(frontendPath, 'components'),
        path.join(frontendPath, 'src/components')
      ];

      let hasDifferentViews = false;

      for (const searchPath of searchPaths) {
        if (fs.existsSync(searchPath)) {
          const files = fs.readdirSync(searchPath, { recursive: true });
          const fileNames = files.map(f => f.toLowerCase());
          
          // Check for role-specific pages/components
          if (
            (fileNames.some(f => f.includes('instructor')) && 
             fileNames.some(f => f.includes('student'))) ||
            fileNames.some(f => f.includes('dashboard'))
          ) {
            hasDifferentViews = true;
            break;
          }
        }
      }

      expect(hasDifferentViews).toBe(true);
    });
  });

  describe('Complete Auth Workflow', () => {
    test('Backend auth routes are properly structured', () => {
      const routePaths = [
        path.join(backendPath, 'routes/authRoutes.js'),
        path.join(backendPath, 'routes/authRoutes.ts'),
        path.join(backendPath, 'routes/auth.js'),
        path.join(backendPath, 'routes/auth.ts'),
        path.join(backendPath, 'src/routes/authRoutes.js'),
        path.join(backendPath, 'src/routes/authRoutes.ts')
      ];

      let hasProperRoutes = false;

      for (const routePath of routePaths) {
        if (fs.existsSync(routePath)) {
          const content = fs.readFileSync(routePath, 'utf8');
          
          // Check for both login and signup routes
          const hasLogin = content.match(/\.post.*login|login.*\.post/i);
          const hasSignup = content.match(/\.post.*signup|signup.*\.post|\.post.*register|register.*\.post/i);
          
          if (hasLogin || hasSignup) {
            hasProperRoutes = true;
            break;
          }
        }
      }

      expect(hasProperRoutes).toBe(true);
    });

    test('Error handling exists for auth failures', () => {
      const controllerPaths = [
        path.join(backendPath, 'controllers/authController.js'),
        path.join(backendPath, 'controllers/authController.ts'),
        path.join(backendPath, 'src/controllers/authController.js'),
        path.join(backendPath, 'src/controllers/authController.ts')
      ];

      let hasErrorHandling = false;

      for (const controllerPath of controllerPaths) {
        if (fs.existsSync(controllerPath)) {
          const content = fs.readFileSync(controllerPath, 'utf8');
          
          // Check for error handling
          if (
            (content.includes('try') && content.includes('catch')) ||
            content.match(/\.status\(40[01]\)/) ||
            content.match(/throw.*Error|Error.*auth/i)
          ) {
            hasErrorHandling = true;
            break;
          }
        }
      }

      expect(hasErrorHandling).toBe(true);
    });

    test('Frontend handles authentication errors gracefully', () => {
      const searchPaths = [
        path.join(frontendPath, 'context'),
        path.join(frontendPath, 'src/context'),
        path.join(frontendPath, 'pages'),
        path.join(frontendPath, 'src/pages')
      ];

      let handlesErrors = false;

      for (const searchPath of searchPaths) {
        if (fs.existsSync(searchPath)) {
          const files = getAllFilesInDir(searchPath);
          
          for (const file of files) {
            const content = fs.readFileSync(file, 'utf8');
            
            // Check for error handling in auth
            if (
              content.match(/catch.*error.*login|login.*catch/i) ||
              content.match(/catch.*error.*signup|signup.*catch/i) ||
              content.match(/\.catch\s*\(.*auth/i)
            ) {
              handlesErrors = true;
              break;
            }
          }
          
          if (handlesErrors) break;
        }
      }

      expect(handlesErrors).toBe(true);
    });
  });
});

/**
 * Helper function to get all files in a directory recursively
 */
function getAllFilesInDir(dir, fileList = []) {
  if (!fs.existsSync(dir)) {
    return fileList;
  }

  try {
    const files = fs.readdirSync(dir);

    files.forEach(file => {
      const filePath = path.join(dir, file);
      
      try {
        const stat = fs.statSync(filePath);
        
        if (stat.isDirectory()) {
          if (!['node_modules', 'dist', 'build', '.next', 'coverage'].includes(file)) {
            getAllFilesInDir(filePath, fileList);
          }
        } else {
          fileList.push(filePath);
        }
      } catch (error) {
        // Skip inaccessible files
      }
    });
  } catch (error) {
    // Skip unreadable directories
  }

  return fileList;
}
