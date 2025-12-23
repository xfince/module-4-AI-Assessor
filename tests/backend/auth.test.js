/**
 * tests/backend/auth.test.js
 * 
 * Tests authentication implementation and security
 * Criterion 3: Authentication & Role-Based Access Control
 */

const fs = require('fs');
const path = require('path');

describe('Authentication System - Criterion 3', () => {
  const backendPath = path.join(process.cwd(), 'grading-folder/backend');

  describe('Authentication Files Existence', () => {
    test('Authentication controller exists', () => {
      const authControllerPaths = [
        path.join(backendPath, 'controllers/authController.js'),
        path.join(backendPath, 'controllers/authController.ts'),
        path.join(backendPath, 'src/controllers/authController.js'),
        path.join(backendPath, 'src/controllers/authController.ts'),
        path.join(backendPath, 'controllers/auth.js'),
        path.join(backendPath, 'controllers/auth.ts')
      ];

      const authControllerExists = authControllerPaths.some(p => fs.existsSync(p));
      expect(authControllerExists).toBe(true);
    });

    test('Authentication routes exist', () => {
      const authRoutesPaths = [
        path.join(backendPath, 'routes/authRoutes.js'),
        path.join(backendPath, 'routes/authRoutes.ts'),
        path.join(backendPath, 'routes/auth.js'),
        path.join(backendPath, 'routes/auth.ts'),
        path.join(backendPath, 'src/routes/authRoutes.js'),
        path.join(backendPath, 'src/routes/authRoutes.ts'),
        path.join(backendPath, 'src/routes/auth.js'),
        path.join(backendPath, 'src/routes/auth.ts')
      ];

      const authRoutesExist = authRoutesPaths.some(p => fs.existsSync(p));
      expect(authRoutesExist).toBe(true);
    });

    test('User model exists', () => {
      const userModelPaths = [
        path.join(backendPath, 'models/User.js'),
        path.join(backendPath, 'models/User.ts'),
        path.join(backendPath, 'src/models/User.js'),
        path.join(backendPath, 'src/models/User.ts'),
        path.join(backendPath, 'models/user.js'),
        path.join(backendPath, 'models/user.ts')
      ];

      const userModelExists = userModelPaths.some(p => fs.existsSync(p));
      expect(userModelExists).toBe(true);
    });
  });

  describe('Password Security', () => {
    test('Password hashing library (bcrypt/bcryptjs) is installed', () => {
      const packageJsonPath = path.join(backendPath, 'package.json');
      
      if (!fs.existsSync(packageJsonPath)) {
        console.warn('Backend package.json not found');
        return;
      }

      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
      const dependencies = {
        ...packageJson.dependencies,
        ...packageJson.devDependencies
      };

      const hasBcrypt = dependencies['bcrypt'] || dependencies['bcryptjs'];
      expect(hasBcrypt).toBeDefined();
    });

    test('User model implements password hashing', () => {
      const userModelPaths = [
        path.join(backendPath, 'models/User.js'),
        path.join(backendPath, 'models/User.ts'),
        path.join(backendPath, 'src/models/User.js'),
        path.join(backendPath, 'src/models/User.ts')
      ];

      let hasPasswordHashing = false;

      for (const modelPath of userModelPaths) {
        if (fs.existsSync(modelPath)) {
          const content = fs.readFileSync(modelPath, 'utf8');
          
          // Check for bcrypt usage
          if (
            content.includes('bcrypt') ||
            content.includes('hash') && content.includes('password')
          ) {
            hasPasswordHashing = true;
            break;
          }
        }
      }

      expect(hasPasswordHashing).toBe(true);
    });

    test('Passwords are not stored in plain text', () => {
      const userModelPaths = [
        path.join(backendPath, 'models/User.js'),
        path.join(backendPath, 'models/User.ts'),
        path.join(backendPath, 'src/models/User.js'),
        path.join(backendPath, 'src/models/User.ts')
      ];

      let usesHashingMiddleware = false;

      for (const modelPath of userModelPaths) {
        if (fs.existsSync(modelPath)) {
          const content = fs.readFileSync(modelPath, 'utf8');
          
          // Check for pre-save hooks or hashing logic
          if (
            content.match(/\.pre\s*\(\s*['"]save['"]/) ||
            content.match(/bcrypt\.(hash|genSalt)/) ||
            content.match(/await\s+hash\(/)
          ) {
            usesHashingMiddleware = true;
            break;
          }
        }
      }

      expect(usesHashingMiddleware).toBe(true);
    });
  });

  describe('JWT Token Implementation', () => {
    test('JWT library (jsonwebtoken) is installed', () => {
      const packageJsonPath = path.join(backendPath, 'package.json');
      
      if (!fs.existsSync(packageJsonPath)) {
        console.warn('Backend package.json not found');
        return;
      }

      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
      const dependencies = {
        ...packageJson.dependencies,
        ...packageJson.devDependencies
      };

      expect(dependencies['jsonwebtoken']).toBeDefined();
    });

    test('JWT tokens are generated in auth controller', () => {
      const authControllerPaths = [
        path.join(backendPath, 'controllers/authController.js'),
        path.join(backendPath, 'controllers/authController.ts'),
        path.join(backendPath, 'src/controllers/authController.js'),
        path.join(backendPath, 'src/controllers/authController.ts'),
        path.join(backendPath, 'controllers/auth.js'),
        path.join(backendPath, 'controllers/auth.ts')
      ];

      let generatesJWT = false;

      for (const controllerPath of authControllerPaths) {
        if (fs.existsSync(controllerPath)) {
          const content = fs.readFileSync(controllerPath, 'utf8');
          
          if (
            content.includes('jwt.sign') ||
            content.includes('jsonwebtoken') ||
            content.match(/sign\s*\([^)]*token/i)
          ) {
            generatesJWT = true;
            break;
          }
        }
      }

      expect(generatesJWT).toBe(true);
    });

    test('JWT secret is configured (environment variable)', () => {
      const envPaths = [
        path.join(backendPath, '.env.example'),
        path.join(backendPath, '.env.sample'),
        path.join(process.cwd(), 'grading-folder/.env.example')
      ];

      let hasJWTSecret = false;

      for (const envPath of envPaths) {
        if (fs.existsSync(envPath)) {
          const content = fs.readFileSync(envPath, 'utf8');
          
          if (
            content.match(/JWT_SECRET/i) ||
            content.match(/TOKEN_SECRET/i) ||
            content.match(/SECRET_KEY/i)
          ) {
            hasJWTSecret = true;
            break;
          }
        }
      }

      // Also check config files
      const configPaths = [
        path.join(backendPath, 'config'),
        path.join(backendPath, 'src/config')
      ];

      for (const configDir of configPaths) {
        if (fs.existsSync(configDir)) {
          const files = getAllFilesInDir(configDir);
          
          for (const file of files) {
            const content = fs.readFileSync(file, 'utf8');
            if (content.match(/JWT_SECRET|TOKEN_SECRET|SECRET/i)) {
              hasJWTSecret = true;
              break;
            }
          }
        }
      }

      expect(hasJWTSecret).toBe(true);
    });
  });

  describe('Authentication Endpoints', () => {
    test('Login/Signup routes are defined', () => {
      const authRoutesPaths = [
        path.join(backendPath, 'routes/authRoutes.js'),
        path.join(backendPath, 'routes/authRoutes.ts'),
        path.join(backendPath, 'routes/auth.js'),
        path.join(backendPath, 'routes/auth.ts'),
        path.join(backendPath, 'src/routes/authRoutes.js'),
        path.join(backendPath, 'src/routes/authRoutes.ts')
      ];

      let hasAuthRoutes = false;

      for (const routePath of authRoutesPaths) {
        if (fs.existsSync(routePath)) {
          const content = fs.readFileSync(routePath, 'utf8');
          
          const hasLogin = content.match(/['"]\/login['"]|['"]\/signin['"]/i);
          const hasSignup = content.match(/['"]\/signup['"]|['"]\/register['"]/i);
          
          if (hasLogin || hasSignup) {
            hasAuthRoutes = true;
            break;
          }
        }
      }

      expect(hasAuthRoutes).toBe(true);
    });

    test('Authentication functions handle login and registration', () => {
      const authControllerPaths = [
        path.join(backendPath, 'controllers/authController.js'),
        path.join(backendPath, 'controllers/authController.ts'),
        path.join(backendPath, 'src/controllers/authController.js'),
        path.join(backendPath, 'src/controllers/authController.ts')
      ];

      let hasAuthFunctions = false;

      for (const controllerPath of authControllerPaths) {
        if (fs.existsSync(controllerPath)) {
          const content = fs.readFileSync(controllerPath, 'utf8');
          
          const hasLoginFunction = content.match(/(login|signin)/i);
          const hasSignupFunction = content.match(/(signup|register)/i);
          
          if ((hasLoginFunction && hasSignupFunction) || 
              (hasLoginFunction && content.includes('create') && content.includes('user'))) {
            hasAuthFunctions = true;
            break;
          }
        }
      }

      expect(hasAuthFunctions).toBe(true);
    });
  });

  describe('TypeScript Integration (if applicable)', () => {
    test('Authentication system uses TypeScript types', () => {
      const tsFiles = [
        path.join(backendPath, 'controllers/authController.ts'),
        path.join(backendPath, 'src/controllers/authController.ts'),
        path.join(backendPath, 'models/User.ts'),
        path.join(backendPath, 'src/models/User.ts')
      ];

      let usesTypeScript = false;

      for (const tsFile of tsFiles) {
        if (fs.existsSync(tsFile)) {
          usesTypeScript = true;
          
          const content = fs.readFileSync(tsFile, 'utf8');
          
          // Check for TypeScript features
          const hasTypes = 
            content.match(/interface\s+\w+/) ||
            content.match(/type\s+\w+\s*=/) ||
            content.match(/:\s*\w+/) ||
            content.includes('Request') ||
            content.includes('Response');
          
          expect(hasTypes).toBeTruthy();
          break;
        }
      }

      // If no TypeScript files found, that's okay (not required)
      if (!usesTypeScript) {
        expect(true).toBe(true);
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

  const files = fs.readdirSync(dir);

  files.forEach(file => {
    const filePath = path.join(dir, file);
    
    try {
      const stat = fs.statSync(filePath);
      
      if (stat.isDirectory()) {
        if (!['node_modules', 'dist', 'build'].includes(file)) {
          getAllFilesInDir(filePath, fileList);
        }
      } else {
        fileList.push(filePath);
      }
    } catch (error) {
      // Skip inaccessible files
    }
  });

  return fileList;
}
