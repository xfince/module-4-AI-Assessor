/**
 * tests/backend/middleware.test.js
 * 
 * Tests authentication middleware implementation
 * Criterion 3: Authentication & Role-Based Access Control
 */

const fs = require('fs');
const path = require('path');

describe('Authentication Middleware - Criterion 3', () => {
  const backendPath = path.join(process.cwd(), 'grading-folder/backend');

  describe('Middleware File Existence', () => {
    test('Authentication middleware file exists', () => {
      const middlewarePaths = [
        path.join(backendPath, 'middleware/auth.js'),
        path.join(backendPath, 'middleware/auth.ts'),
        path.join(backendPath, 'middleware/authMiddleware.js'),
        path.join(backendPath, 'middleware/authMiddleware.ts'),
        path.join(backendPath, 'src/middleware/auth.js'),
        path.join(backendPath, 'src/middleware/auth.ts'),
        path.join(backendPath, 'middlewares/auth.js'),
        path.join(backendPath, 'middlewares/auth.ts')
      ];

      const middlewareExists = middlewarePaths.some(p => fs.existsSync(p));
      expect(middlewareExists).toBe(true);
    });

    test('Middleware directory contains authentication-related files', () => {
      const middlewareDirs = [
        path.join(backendPath, 'middleware'),
        path.join(backendPath, 'src/middleware'),
        path.join(backendPath, 'middlewares')
      ];

      let hasAuthFiles = false;

      for (const dir of middlewareDirs) {
        if (fs.existsSync(dir)) {
          const files = fs.readdirSync(dir);
          
          if (files.some(f => f.toLowerCase().includes('auth'))) {
            hasAuthFiles = true;
            break;
          }
        }
      }

      expect(hasAuthFiles).toBe(true);
    });
  });

  describe('JWT Token Verification', () => {
    test('Middleware verifies JWT tokens', () => {
      const middlewarePaths = [
        path.join(backendPath, 'middleware'),
        path.join(backendPath, 'src/middleware'),
        path.join(backendPath, 'middlewares')
      ];

      let hasJWTVerification = false;

      for (const middlewarePath of middlewarePaths) {
        if (fs.existsSync(middlewarePath)) {
          const files = getAllFilesInDir(middlewarePath);
          
          for (const file of files) {
            const content = fs.readFileSync(file, 'utf8');
            
            // Check for JWT verification
            if (
              content.includes('jwt.verify') ||
              content.includes('jsonwebtoken') ||
              content.match(/verify\s*\([^)]*token/i)
            ) {
              hasJWTVerification = true;
              break;
            }
          }
          
          if (hasJWTVerification) break;
        }
      }

      expect(hasJWTVerification).toBe(true);
    });

    test('Middleware extracts token from request headers', () => {
      const middlewarePaths = [
        path.join(backendPath, 'middleware'),
        path.join(backendPath, 'src/middleware'),
        path.join(backendPath, 'middlewares')
      ];

      let extractsToken = false;

      for (const middlewarePath of middlewarePaths) {
        if (fs.existsSync(middlewarePath)) {
          const files = getAllFilesInDir(middlewarePath);
          
          for (const file of files) {
            const content = fs.readFileSync(file, 'utf8');
            
            // Check for token extraction from headers
            if (
              content.match(/req\.headers\[?['"]authorization['"]\]?/i) ||
              content.match(/Authorization.*Bearer/i) ||
              content.match(/getHeader.*authorization/i)
            ) {
              extractsToken = true;
              break;
            }
          }
          
          if (extractsToken) break;
        }
      }

      expect(extractsToken).toBe(true);
    });

    test('Middleware attaches user data to request object', () => {
      const middlewarePaths = [
        path.join(backendPath, 'middleware'),
        path.join(backendPath, 'src/middleware'),
        path.join(backendPath, 'middlewares')
      ];

      let attachesUser = false;

      for (const middlewarePath of middlewarePaths) {
        if (fs.existsSync(middlewarePath)) {
          const files = getAllFilesInDir(middlewarePath);
          
          for (const file of files) {
            const content = fs.readFileSync(file, 'utf8');
            
            // Check for attaching user to request
            if (
              content.match(/req\.user\s*=/) ||
              content.match(/request\.user\s*=/)
            ) {
              attachesUser = true;
              break;
            }
          }
          
          if (attachesUser) break;
        }
      }

      expect(attachesUser).toBe(true);
    });
  });

  describe('Protected Route Implementation', () => {
    test('Routes use authentication middleware', () => {
      const routePaths = [
        path.join(backendPath, 'routes'),
        path.join(backendPath, 'src/routes')
      ];

      let usesAuthMiddleware = false;

      for (const routePath of routePaths) {
        if (fs.existsSync(routePath)) {
          const files = getAllFilesInDir(routePath);
          
          for (const file of files) {
            const content = fs.readFileSync(file, 'utf8');
            
            // Check for middleware usage in routes
            if (
              content.match(/auth\w*,/i) ||
              content.match(/protect|authenticate|requireAuth/i) ||
              content.match(/middleware.*auth/i)
            ) {
              usesAuthMiddleware = true;
              break;
            }
          }
          
          if (usesAuthMiddleware) break;
        }
      }

      expect(usesAuthMiddleware).toBe(true);
    });

    test('Middleware handles unauthorized access attempts', () => {
      const middlewarePaths = [
        path.join(backendPath, 'middleware'),
        path.join(backendPath, 'src/middleware'),
        path.join(backendPath, 'middlewares')
      ];

      let handlesUnauthorized = false;

      for (const middlewarePath of middlewarePaths) {
        if (fs.existsSync(middlewarePath)) {
          const files = getAllFilesInDir(middlewarePath);
          
          for (const file of files) {
            const content = fs.readFileSync(file, 'utf8');
            
            // Check for unauthorized handling
            if (
              content.match(/\.status\(401\)/) ||
              content.match(/401|Unauthorized/i) ||
              content.match(/throw.*auth/i)
            ) {
              handlesUnauthorized = true;
              break;
            }
          }
          
          if (handlesUnauthorized) break;
        }
      }

      expect(handlesUnauthorized).toBe(true);
    });
  });

  describe('Error Handling in Middleware', () => {
    test('Middleware has try-catch blocks or error handling', () => {
      const middlewarePaths = [
        path.join(backendPath, 'middleware'),
        path.join(backendPath, 'src/middleware'),
        path.join(backendPath, 'middlewares')
      ];

      let hasErrorHandling = false;

      for (const middlewarePath of middlewarePaths) {
        if (fs.existsSync(middlewarePath)) {
          const files = getAllFilesInDir(middlewarePath);
          
          for (const file of files) {
            const content = fs.readFileSync(file, 'utf8');
            
            // Check for error handling
            if (
              content.includes('try') && content.includes('catch') ||
              content.match(/\.catch\s*\(/) ||
              content.includes('next(error)') ||
              content.includes('next(err)')
            ) {
              hasErrorHandling = true;
              break;
            }
          }
          
          if (hasErrorHandling) break;
        }
      }

      expect(hasErrorHandling).toBe(true);
    });

    test('Invalid tokens are handled properly', () => {
      const middlewarePaths = [
        path.join(backendPath, 'middleware'),
        path.join(backendPath, 'src/middleware'),
        path.join(backendPath, 'middlewares')
      ];

      let handlesInvalidTokens = false;

      for (const middlewarePath of middlewarePaths) {
        if (fs.existsSync(middlewarePath)) {
          const files = getAllFilesInDir(middlewarePath);
          
          for (const file of files) {
            const content = fs.readFileSync(file, 'utf8');
            
            // Check for invalid token handling
            if (
              content.match(/catch.*token|token.*invalid|JsonWebTokenError/i) ||
              (content.includes('verify') && content.includes('catch'))
            ) {
              handlesInvalidTokens = true;
              break;
            }
          }
          
          if (handlesInvalidTokens) break;
        }
      }

      expect(handlesInvalidTokens).toBe(true);
    });

    test('Missing tokens are handled with appropriate error response', () => {
      const middlewarePaths = [
        path.join(backendPath, 'middleware'),
        path.join(backendPath, 'src/middleware'),
        path.join(backendPath, 'middlewares')
      ];

      let handlesMissingTokens = false;

      for (const middlewarePath of middlewarePaths) {
        if (fs.existsSync(middlewarePath)) {
          const files = getAllFilesInDir(middlewarePath);
          
          for (const file of files) {
            const content = fs.readFileSync(file, 'utf8');
            
            // Check for missing token handling
            if (
              content.match(/if\s*\(\s*!.*token/i) ||
              content.match(/token.*null|undefined/i) ||
              content.match(/no.*token.*provided/i)
            ) {
              handlesMissingTokens = true;
              break;
            }
          }
          
          if (handlesMissingTokens) break;
        }
      }

      expect(handlesMissingTokens).toBe(true);
    });
  });

  describe('TypeScript Middleware Typing (if applicable)', () => {
    test('Middleware uses proper TypeScript types for Request/Response', () => {
      const middlewarePaths = [
        path.join(backendPath, 'middleware'),
        path.join(backendPath, 'src/middleware'),
        path.join(backendPath, 'middlewares')
      ];

      let usesTypeScript = false;
      let hasProperTypes = false;

      for (const middlewarePath of middlewarePaths) {
        if (fs.existsSync(middlewarePath)) {
          const files = getAllFilesInDir(middlewarePath).filter(f => 
            f.endsWith('.ts')
          );
          
          if (files.length > 0) {
            usesTypeScript = true;
            
            for (const file of files) {
              const content = fs.readFileSync(file, 'utf8');
              
              // Check for TypeScript types
              if (
                content.match(/:\s*Request/) ||
                content.match(/:\s*Response/) ||
                content.match(/:\s*NextFunction/) ||
                content.match(/interface.*User/)
              ) {
                hasProperTypes = true;
                break;
              }
            }
          }
          
          if (hasProperTypes) break;
        }
      }

      // If not using TypeScript, pass the test
      if (!usesTypeScript) {
        expect(true).toBe(true);
      } else {
        expect(hasProperTypes).toBe(true);
      }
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
