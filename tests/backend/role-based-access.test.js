/**
 * tests/backend/role-based-access.test.js
 * 
 * Tests role-based access control implementation
 * Criterion 3: Authentication & Role-Based Access Control
 */

const fs = require('fs');
const path = require('path');

describe('Role-Based Access Control - Criterion 3', () => {
  const backendPath = path.join(process.cwd(), 'grading-folder/backend');
  const frontendPath = path.join(process.cwd(), 'grading-folder/frontend');

  describe('Role Definition & Types', () => {
    test('User roles are defined (Student/Instructor)', () => {
      const searchPaths = [
        path.join(backendPath, 'models'),
        path.join(backendPath, 'src/models'),
        path.join(backendPath, 'types'),
        path.join(backendPath, 'src/types'),
        path.join(process.cwd(), 'grading-folder/types'),
        path.join(process.cwd(), 'grading-folder/shared/types')
      ];

      let hasRoleDefinitions = false;

      for (const searchPath of searchPaths) {
        if (fs.existsSync(searchPath)) {
          const files = getAllFilesInDir(searchPath);
          
          for (const file of files) {
            const content = fs.readFileSync(file, 'utf8');
            
            // Check for role definitions
            if (
              content.match(/role\s*:\s*\{[^}]*enum/i) ||
              content.match(/enum.*role/i) ||
              content.match(/role\s*:\s*\[['"]student['"],\s*['"]instructor['"]\]/i) ||
              content.match(/['"]student['"].*['"]instructor['"]/i) ||
              content.match(/type\s+\w*Role\w*\s*=/i)
            ) {
              hasRoleDefinitions = true;
              break;
            }
          }
          
          if (hasRoleDefinitions) break;
        }
      }

      expect(hasRoleDefinitions).toBe(true);
    });

    test('TypeScript role types exist (if using TypeScript)', () => {
      const typePaths = [
        path.join(backendPath, 'types'),
        path.join(backendPath, 'src/types'),
        path.join(backendPath, 'models'),
        path.join(backendPath, 'src/models'),
        path.join(process.cwd(), 'grading-folder/types')
      ];

      let hasTypeScriptRoles = false;

      for (const typePath of typePaths) {
        if (fs.existsSync(typePath)) {
          const tsFiles = getAllFilesInDir(typePath).filter(f => 
            f.endsWith('.ts') || f.endsWith('.tsx')
          );
          
          for (const file of tsFiles) {
            const content = fs.readFileSync(file, 'utf8');
            
            if (
              content.match(/enum\s+\w*Role/i) ||
              content.match(/type\s+\w*Role\w*\s*=\s*['"]student['"]|['"]instructor['"]/i) ||
              content.match(/interface\s+(Student|Instructor)/) ||
              content.match(/role\s*:\s*['"]student['"]|['"]instructor['"]/i)
            ) {
              hasTypeScriptRoles = true;
              break;
            }
          }
          
          if (hasTypeScriptRoles) break;
        }
      }

      // Not required if not using TypeScript
      if (!hasTypeScriptRoles) {
        // Check if TypeScript is used at all
        const backendTsFiles = getAllFilesInDir(backendPath).filter(f => 
          f.endsWith('.ts')
        );
        
        if (backendTsFiles.length === 0) {
          expect(true).toBe(true); // Pass if not using TypeScript
        }
      } else {
        expect(hasTypeScriptRoles).toBe(true);
      }
    });

    test('User model includes role field', () => {
      const userModelPaths = [
        path.join(backendPath, 'models/User.js'),
        path.join(backendPath, 'models/User.ts'),
        path.join(backendPath, 'src/models/User.js'),
        path.join(backendPath, 'src/models/User.ts')
      ];

      let hasRoleField = false;

      for (const modelPath of userModelPaths) {
        if (fs.existsSync(modelPath)) {
          const content = fs.readFileSync(modelPath, 'utf8');
          
          if (content.match(/role\s*:/i)) {
            hasRoleField = true;
            break;
          }
        }
      }

      expect(hasRoleField).toBe(true);
    });
  });

  describe('Backend Role Protection', () => {
    test('Role-based middleware exists', () => {
      const middlewarePaths = [
        path.join(backendPath, 'middleware'),
        path.join(backendPath, 'src/middleware'),
        path.join(backendPath, 'middlewares'),
        path.join(backendPath, 'src/middlewares')
      ];

      let hasRoleMiddleware = false;

      for (const middlewarePath of middlewarePaths) {
        if (fs.existsSync(middlewarePath)) {
          const files = getAllFilesInDir(middlewarePath);
          
          for (const file of files) {
            const content = fs.readFileSync(file, 'utf8');
            
            // Check for role checking logic
            if (
              content.match(/checkRole|verifyRole|requireRole|isInstructor|isStudent/i) ||
              (content.includes('role') && content.includes('req.user')) ||
              content.match(/user\.role\s*===/)
            ) {
              hasRoleMiddleware = true;
              break;
            }
          }
          
          if (hasRoleMiddleware) break;
        }
      }

      expect(hasRoleMiddleware).toBe(true);
    });

    test('Instructor-only routes are protected with role checks', () => {
      const routePaths = [
        path.join(backendPath, 'routes'),
        path.join(backendPath, 'src/routes')
      ];

      let hasProtectedRoutes = false;

      for (const routePath of routePaths) {
        if (fs.existsSync(routePath)) {
          const files = getAllFilesInDir(routePath);
          
          for (const file of files) {
            const content = fs.readFileSync(file, 'utf8');
            
            // Look for middleware usage with role checks
            if (
              content.match(/isInstructor|requireInstructor|checkRole.*instructor/i) ||
              content.match(/middleware.*role/i) ||
              (content.includes('instructor') && content.match(/\.use|\.get|\.post|\.put|\.delete/))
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

    test('Role validation logic is implemented', () => {
      const controllerPaths = [
        path.join(backendPath, 'controllers'),
        path.join(backendPath, 'src/controllers'),
        path.join(backendPath, 'middleware'),
        path.join(backendPath, 'src/middleware')
      ];

      let hasRoleValidation = false;

      for (const controllerPath of controllerPaths) {
        if (fs.existsSync(controllerPath)) {
          const files = getAllFilesInDir(controllerPath);
          
          for (const file of files) {
            const content = fs.readFileSync(file, 'utf8');
            
            // Look for role validation logic
            if (
              content.match(/req\.user\.role\s*===/) ||
              content.match(/user\.role\s*!==/) ||
              content.match(/if\s*\([^)]*role[^)]*\)/) ||
              content.match(/role\s*===\s*['"]instructor['"]|['"]student['"]/i)
            ) {
              hasRoleValidation = true;
              break;
            }
          }
          
          if (hasRoleValidation) break;
        }
      }

      expect(hasRoleValidation).toBe(true);
    });
  });

  describe('Frontend Role-Based Rendering', () => {
    test('Frontend handles user roles', () => {
      const searchPaths = [
        path.join(frontendPath, 'context'),
        path.join(frontendPath, 'src/context'),
        path.join(frontendPath, 'hooks'),
        path.join(frontendPath, 'src/hooks'),
        path.join(frontendPath, 'components'),
        path.join(frontendPath, 'src/components')
      ];

      let hasRoleHandling = false;

      for (const searchPath of searchPaths) {
        if (fs.existsSync(searchPath)) {
          const files = getAllFilesInDir(searchPath);
          
          for (const file of files) {
            const content = fs.readFileSync(file, 'utf8');
            
            // Look for role-based logic in frontend
            if (
              content.match(/user\.role/i) ||
              content.match(/role\s*===\s*['"]instructor['"]|['"]student['"]/i) ||
              content.match(/isInstructor|isStudent/i)
            ) {
              hasRoleHandling = true;
              break;
            }
          }
          
          if (hasRoleHandling) break;
        }
      }

      expect(hasRoleHandling).toBe(true);
    });

    test('Conditional rendering based on user roles exists', () => {
      const componentPaths = [
        path.join(frontendPath, 'components'),
        path.join(frontendPath, 'src/components'),
        path.join(frontendPath, 'pages'),
        path.join(frontendPath, 'src/pages'),
        path.join(frontendPath, 'app')
      ];

      let hasConditionalRendering = false;

      for (const componentPath of componentPaths) {
        if (fs.existsSync(componentPath)) {
          const files = getAllFilesInDir(componentPath).filter(f => 
            f.endsWith('.jsx') || f.endsWith('.tsx') || f.endsWith('.js') || f.endsWith('.ts')
          );
          
          for (const file of files) {
            const content = fs.readFileSync(file, 'utf8');
            
            // Look for conditional rendering with roles
            if (
              content.match(/\{.*role.*&&/i) ||
              content.match(/role\s*===.*\?/i) ||
              content.match(/if\s*\(.*role.*\)/i)
            ) {
              hasConditionalRendering = true;
              break;
            }
          }
          
          if (hasConditionalRendering) break;
        }
      }

      expect(hasConditionalRendering).toBe(true);
    });

    test('AuthContext or similar state management for roles exists', () => {
      const contextPaths = [
        path.join(frontendPath, 'context/AuthContext.jsx'),
        path.join(frontendPath, 'context/AuthContext.tsx'),
        path.join(frontendPath, 'src/context/AuthContext.jsx'),
        path.join(frontendPath, 'src/context/AuthContext.tsx'),
        path.join(frontendPath, 'context/auth.jsx'),
        path.join(frontendPath, 'context/auth.tsx')
      ];

      let hasAuthContext = false;

      for (const contextPath of contextPaths) {
        if (fs.existsSync(contextPath)) {
          const content = fs.readFileSync(contextPath, 'utf8');
          
          // Check if context manages role
          if (
            content.includes('createContext') &&
            (content.includes('role') || content.includes('user'))
          ) {
            hasAuthContext = true;
            break;
          }
        }
      }

      expect(hasAuthContext).toBe(true);
    });
  });

  describe('Access Control Enforcement', () => {
    test('Backend prevents unauthorized access to instructor routes', () => {
      const middlewarePaths = [
        path.join(backendPath, 'middleware'),
        path.join(backendPath, 'src/middleware')
      ];

      let hasAccessControl = false;

      for (const middlewarePath of middlewarePaths) {
        if (fs.existsSync(middlewarePath)) {
          const files = getAllFilesInDir(middlewarePath);
          
          for (const file of files) {
            const content = fs.readFileSync(file, 'utf8');
            
            // Look for authorization checks
            if (
              content.match(/403|Forbidden|Unauthorized/i) ||
              content.match(/return.*status\(40[13]\)/) ||
              content.match(/throw.*error.*author/i)
            ) {
              hasAccessControl = true;
              break;
            }
          }
          
          if (hasAccessControl) break;
        }
      }

      expect(hasAccessControl).toBe(true);
    });

    test('Error responses for unauthorized access are implemented', () => {
      const backendFiles = [
        ...getAllFilesInDir(path.join(backendPath, 'middleware')),
        ...getAllFilesInDir(path.join(backendPath, 'controllers')),
        ...getAllFilesInDir(path.join(backendPath, 'src/middleware')),
        ...getAllFilesInDir(path.join(backendPath, 'src/controllers'))
      ];

      let hasErrorResponses = false;

      for (const file of backendFiles) {
        const content = fs.readFileSync(file, 'utf8');
        
        if (
          content.match(/\.status\(40[13]\)/) ||
          content.match(/403|401/) ||
          content.match(/['"]Unauthorized['"]|['"]Forbidden['"]/i)
        ) {
          hasErrorResponses = true;
          break;
        }
      }

      expect(hasErrorResponses).toBe(true);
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
