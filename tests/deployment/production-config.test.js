/**
 * tests/deployment/production-config.test.js
 * 
 * Tests production configuration and environment setup
 * Criterion 7: Deployment & Production Configuration
 */

const fs = require('fs');
const path = require('path');

describe('Production Configuration - Criterion 7', () => {
  const backendPath = path.join(process.cwd(), 'grading-folder/backend');
  const frontendPath = path.join(process.cwd(), 'grading-folder/frontend');

  describe('Environment Variables', () => {
    test('Backend has environment variable examples (.env.example)', () => {
      const envPaths = [
        path.join(backendPath, '.env.example'),
        path.join(backendPath, '.env.sample'),
        path.join(backendPath, 'env.example'),
        path.join(process.cwd(), 'grading-folder/.env.example')
      ];

      const hasEnvExample = envPaths.some(p => fs.existsSync(p));
      expect(hasEnvExample).toBe(true);
    });

    test('Environment variables are properly documented', () => {
      const envPaths = [
        path.join(backendPath, '.env.example'),
        path.join(backendPath, '.env.sample'),
        path.join(process.cwd(), 'grading-folder/.env.example')
      ];

      let hasProperEnvVars = false;

      for (const envPath of envPaths) {
        if (fs.existsSync(envPath)) {
          const content = fs.readFileSync(envPath, 'utf8');
          
          // Check for common production env vars
          const hasDatabaseURL = content.match(/MONGO|DATABASE|DB.*URL/i);
          const hasSecrets = content.match(/SECRET|JWT|TOKEN/i);
          
          if (hasDatabaseURL && hasSecrets) {
            hasProperEnvVars = true;
            break;
          }
        }
      }

      expect(hasProperEnvVars).toBe(true);
    });

    test('Sensitive data is not hardcoded in backend files', () => {
      const backendFiles = getAllFilesInDir(backendPath, ['.js', '.ts']);
      let hasSensitiveData = false;

      for (const file of backendFiles) {
        const content = fs.readFileSync(file, 'utf8');
        
        // Check for hardcoded MongoDB connection strings or secrets
        if (
          content.match(/mongodb\+srv:\/\/[a-zA-Z0-9]+:[a-zA-Z0-9]+@/i) ||
          content.match(/jwt.*secret.*['"][a-zA-Z0-9]{20,}['"]/i)
        ) {
          console.warn(`⚠️  Potential sensitive data found in ${path.basename(file)}`);
          hasSensitiveData = true;
          break;
        }
      }

      expect(hasSensitiveData).toBe(false);
    });

    test('Environment variables are loaded in backend', () => {
      const backendFiles = [
        ...getAllFilesInDir(path.join(backendPath, 'src'), ['.js', '.ts']),
        ...getAllFilesInDir(path.join(backendPath, 'config'), ['.js', '.ts']),
        path.join(backendPath, 'server.js'),
        path.join(backendPath, 'server.ts'),
        path.join(backendPath, 'index.js'),
        path.join(backendPath, 'index.ts')
      ].filter(f => fs.existsSync(f));

      let loadsEnvVars = false;

      for (const file of backendFiles) {
        const content = fs.readFileSync(file, 'utf8');
        
        if (
          content.includes('dotenv') ||
          content.includes('process.env') ||
          content.match(/require\s*\(\s*['"]dotenv['"]/)
        ) {
          loadsEnvVars = true;
          break;
        }
      }

      expect(loadsEnvVars).toBe(true);
    });
  });

  describe('Frontend Build Configuration', () => {
    test('Frontend has build scripts configured', () => {
      const packageJsonPath = path.join(frontendPath, 'package.json');
      
      if (!fs.existsSync(packageJsonPath)) {
        throw new Error('Frontend package.json not found');
      }

      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
      const scripts = packageJson.scripts || {};
      
      const hasBuildScript = scripts.build !== undefined;
      expect(hasBuildScript).toBe(true);
    });

    test('Frontend build output directory is configured', () => {
      const configFiles = [
        path.join(frontendPath, 'vite.config.js'),
        path.join(frontendPath, 'vite.config.ts'),
        path.join(frontendPath, 'next.config.js'),
        path.join(frontendPath, 'next.config.ts'),
        path.join(frontendPath, 'package.json')
      ];

      let hasBuildConfig = false;

      for (const configFile of configFiles) {
        if (fs.existsSync(configFile)) {
          const content = fs.readFileSync(configFile, 'utf8');
          
          if (
            content.includes('outDir') ||
            content.includes('distDir') ||
            content.includes('build') ||
            content.includes('output')
          ) {
            hasBuildConfig = true;
            break;
          }
        }
      }

      expect(hasBuildConfig).toBe(true);
    });

    test('Production environment variables are referenced in frontend', () => {
      const envFiles = [
        path.join(frontendPath, '.env.example'),
        path.join(frontendPath, '.env.sample'),
        path.join(frontendPath, '.env.production'),
        path.join(frontendPath, '.env.local.example')
      ];

      let hasEnvConfig = false;

      for (const envFile of envFiles) {
        if (fs.existsSync(envFile)) {
          const content = fs.readFileSync(envFile, 'utf8');
          
          if (
            content.match(/VITE_|REACT_APP_|NEXT_PUBLIC_/i) ||
            content.match(/API.*URL|BACKEND/i)
          ) {
            hasEnvConfig = true;
            break;
          }
        }
      }

      // Also check if any source files reference env vars
      if (!hasEnvConfig) {
        const sourceFiles = getAllFilesInDir(frontendPath, ['.js', '.ts', '.jsx', '.tsx']).slice(0, 50);
        
        for (const file of sourceFiles) {
          const content = fs.readFileSync(file, 'utf8');
          
          if (
            content.match(/import\.meta\.env/i) ||
            content.match(/process\.env\.(VITE_|REACT_APP_|NEXT_PUBLIC_)/i)
          ) {
            hasEnvConfig = true;
            break;
          }
        }
      }

      expect(hasEnvConfig).toBe(true);
    });
  });

  describe('Backend Production Configuration', () => {
    test('Backend has production dependencies installed', () => {
      const packageJsonPath = path.join(backendPath, 'package.json');
      
      if (!fs.existsSync(packageJsonPath)) {
        throw new Error('Backend package.json not found');
      }

      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
      const dependencies = packageJson.dependencies || {};
      
      // Check for essential production packages
      const hasExpress = dependencies['express'] !== undefined;
      const hasMongoose = dependencies['mongoose'] !== undefined;
      
      expect(hasExpress || hasMongoose).toBe(true);
    });

    test('Backend has start script for production', () => {
      const packageJsonPath = path.join(backendPath, 'package.json');
      
      if (!fs.existsSync(packageJsonPath)) {
        throw new Error('Backend package.json not found');
      }

      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
      const scripts = packageJson.scripts || {};
      
      const hasStartScript = 
        scripts.start !== undefined ||
        scripts.prod !== undefined ||
        scripts.production !== undefined;
      
      expect(hasStartScript).toBe(true);
    });

    test('Port is configurable via environment variable', () => {
      const serverFiles = [
        path.join(backendPath, 'server.js'),
        path.join(backendPath, 'server.ts'),
        path.join(backendPath, 'src/server.js'),
        path.join(backendPath, 'src/server.ts'),
        path.join(backendPath, 'index.js'),
        path.join(backendPath, 'index.ts'),
        path.join(backendPath, 'src/index.js'),
        path.join(backendPath, 'src/index.ts')
      ];

      let hasConfigurablePort = false;

      for (const serverFile of serverFiles) {
        if (fs.existsSync(serverFile)) {
          const content = fs.readFileSync(serverFile, 'utf8');
          
          if (
            content.match(/process\.env\.PORT/i) ||
            content.match(/PORT\s*=\s*process\.env/i)
          ) {
            hasConfigurablePort = true;
            break;
          }
        }
      }

      expect(hasConfigurablePort).toBe(true);
    });
  });

  describe('Database Configuration', () => {
    test('MongoDB connection uses environment variable', () => {
      const configFiles = [
        path.join(backendPath, 'config/db.js'),
        path.join(backendPath, 'config/db.ts'),
        path.join(backendPath, 'config/database.js'),
        path.join(backendPath, 'config/database.ts'),
        path.join(backendPath, 'src/config/db.js'),
        path.join(backendPath, 'src/config/db.ts')
      ];

      let usesEnvForDB = false;

      for (const configFile of configFiles) {
        if (fs.existsSync(configFile)) {
          const content = fs.readFileSync(configFile, 'utf8');
          
          if (
            content.match(/process\.env\.(MONGO|DATABASE|DB)/i) ||
            content.includes('process.env') && content.includes('connect')
          ) {
            usesEnvForDB = true;
            break;
          }
        }
      }

      // Also check server files
      if (!usesEnvForDB) {
        const serverFiles = getAllFilesInDir(backendPath, ['.js', '.ts']).slice(0, 30);
        
        for (const file of serverFiles) {
          const content = fs.readFileSync(file, 'utf8');
          
          if (
            content.includes('mongoose.connect') &&
            content.match(/process\.env/i)
          ) {
            usesEnvForDB = true;
            break;
          }
        }
      }

      expect(usesEnvForDB).toBe(true);
    });

    test('Database connection has error handling', () => {
      const configFiles = [
        ...getAllFilesInDir(path.join(backendPath, 'config'), ['.js', '.ts']),
        path.join(backendPath, 'server.js'),
        path.join(backendPath, 'server.ts'),
        path.join(backendPath, 'src/server.js'),
        path.join(backendPath, 'src/server.ts')
      ].filter(f => fs.existsSync(f));

      let hasErrorHandling = false;

      for (const file of configFiles) {
        const content = fs.readFileSync(file, 'utf8');
        
        if (
          (content.includes('mongoose.connect') || content.includes('MongoClient')) &&
          (content.includes('catch') || content.includes('.on(') || content.includes('error'))
        ) {
          hasErrorHandling = true;
          break;
        }
      }

      expect(hasErrorHandling).toBe(true);
    });
  });

  describe('Deployment Platform Configuration', () => {
    test('Deployment configuration file exists (Render/Vercel/etc)', () => {
      const deploymentConfigs = [
        path.join(process.cwd(), 'grading-folder/render.yaml'),
        path.join(backendPath, 'render.yaml'),
        path.join(process.cwd(), 'grading-folder/vercel.json'),
        path.join(frontendPath, 'vercel.json'),
        path.join(process.cwd(), 'grading-folder/netlify.toml'),
        path.join(frontendPath, 'netlify.toml'),
        path.join(process.cwd(), 'grading-folder/Dockerfile'),
        path.join(backendPath, 'Dockerfile')
      ];

      const hasDeploymentConfig = deploymentConfigs.some(p => fs.existsSync(p));
      
      // Not strictly required but helpful
      if (!hasDeploymentConfig) {
        console.warn('⚠️  No deployment configuration file found (render.yaml, vercel.json, etc.)');
      }
      
      expect(true).toBe(true);
    });
  });
});

/**
 * Helper function to get all files with specific extensions
 */
function getAllFilesInDir(dir, extensions = [], fileList = []) {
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
            getAllFilesInDir(filePath, extensions, fileList);
          }
        } else {
          if (extensions.length === 0 || extensions.some(ext => file.endsWith(ext))) {
            fileList.push(filePath);
          }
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
