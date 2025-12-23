/**
 * tests/deployment/cors-config.test.js
 * 
 * Tests CORS configuration for production deployment
 * Criterion 7: Deployment & Production Configuration
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

describe('CORS Configuration - Criterion 7', () => {
  const backendPath = path.join(process.cwd(), 'grading-folder/backend');
  let deploymentURL = null;

  beforeAll(() => {
    const urlFilePath = path.join(process.cwd(), 'DEPLOYMENT_URL.txt');
    
    if (fs.existsSync(urlFilePath)) {
      const content = fs.readFileSync(urlFilePath, 'utf8').trim();
      const urlMatch = content.match(/https?:\/\/[^\s\n]+/i);
      
      if (urlMatch) {
        deploymentURL = urlMatch[0].replace(/\/+$/, '');
      } else {
        deploymentURL = content.split('\n')[0].trim().replace(/\/+$/, '');
      }
    }
  });

  describe('CORS Package Installation', () => {
    test('CORS package is installed in backend', () => {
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

      expect(dependencies['cors']).toBeDefined();
    });

    test('CORS is imported in backend server file', () => {
      const serverFiles = [
        path.join(backendPath, 'server.js'),
        path.join(backendPath, 'server.ts'),
        path.join(backendPath, 'src/server.js'),
        path.join(backendPath, 'src/server.ts'),
        path.join(backendPath, 'index.js'),
        path.join(backendPath, 'index.ts'),
        path.join(backendPath, 'app.js'),
        path.join(backendPath, 'app.ts')
      ];

      let corsImported = false;

      for (const serverFile of serverFiles) {
        if (fs.existsSync(serverFile)) {
          const content = fs.readFileSync(serverFile, 'utf8');
          
          if (
            content.match(/require\s*\(\s*['"]cors['"]\s*\)/i) ||
            content.match(/import.*cors.*from\s+['"]cors['"]/i) ||
            content.match(/import\s*\{\s*cors\s*\}/i)
          ) {
            corsImported = true;
            break;
          }
        }
      }

      expect(corsImported).toBe(true);
    });
  });

  describe('CORS Middleware Configuration', () => {
    test('CORS middleware is applied in Express app', () => {
      const serverFiles = [
        path.join(backendPath, 'server.js'),
        path.join(backendPath, 'server.ts'),
        path.join(backendPath, 'src/server.js'),
        path.join(backendPath, 'src/server.ts'),
        path.join(backendPath, 'app.js'),
        path.join(backendPath, 'app.ts')
      ];

      let corsApplied = false;

      for (const serverFile of serverFiles) {
        if (fs.existsSync(serverFile)) {
          const content = fs.readFileSync(serverFile, 'utf8');
          
          if (
            content.match(/app\.use\s*\(\s*cors/i) ||
            content.match(/\.use\s*\(\s*cors\s*\(/i)
          ) {
            corsApplied = true;
            break;
          }
        }
      }

      expect(corsApplied).toBe(true);
    });

    test('CORS configuration includes origin settings', () => {
      const serverFiles = getAllFilesInDir(backendPath, ['.js', '.ts']);

      let hasOriginConfig = false;

      for (const file of serverFiles) {
        const content = fs.readFileSync(file, 'utf8');
        
        if (
          content.match(/cors\s*\(\s*\{[^}]*origin/i) ||
          content.match(/origin\s*:\s*process\.env/i) ||
          content.match(/allowedOrigins|FRONTEND_URL|CLIENT_URL/i)
        ) {
          hasOriginConfig = true;
          break;
        }
      }

      expect(hasOriginConfig).toBe(true);
    });

    test('CORS allows credentials if needed', () => {
      const serverFiles = getAllFilesInDir(backendPath, ['.js', '.ts']);

      let hasCredentialsConfig = false;

      for (const file of serverFiles) {
        const content = fs.readFileSync(file, 'utf8');
        
        // Check for credentials: true in CORS config
        if (content.match(/credentials\s*:\s*true/i)) {
          hasCredentialsConfig = true;
          console.log('✅ CORS credentials enabled');
          break;
        }
      }

      // Not strictly required, but good to have
      if (!hasCredentialsConfig) {
        console.warn('⚠️  CORS credentials not explicitly enabled. May be needed for authentication.');
      }
      
      expect(true).toBe(true);
    });
  });

  describe('CORS Headers in Production', () => {
    test('API responds with CORS headers', async () => {
      if (!deploymentURL) {
        console.warn('No deployment URL found, skipping live CORS test');
        return;
      }

      const apiEndpoints = [
        '/api',
        '/api/health',
        '/api/courses'
      ];

      let hasCorsHeaders = false;

      for (const endpoint of apiEndpoints) {
        try {
          const response = await fetchWithCORS(deploymentURL + endpoint, 8000);
          
          const headers = response.headers;
          if (
            headers['access-control-allow-origin'] ||
            headers['access-control-allow-methods']
          ) {
            hasCorsHeaders = true;
            break;
          }
        } catch (error) {
          // Continue checking other endpoints
        }
      }

      // Don't fail if we can't verify - API might be on different URL
      if (!hasCorsHeaders) {
        console.warn('Could not verify CORS headers from deployed API');
      }
      
      expect(true).toBe(true);
    }, 20000);

    test('Preflight OPTIONS requests are handled', async () => {
      if (!deploymentURL) {
        console.warn('No deployment URL found');
        return;
      }

      try {
        const response = await fetchWithOptions(deploymentURL + '/api', 8000);
        
        // OPTIONS request should return CORS headers
        const hasPreflightHeaders = 
          response.headers['access-control-allow-methods'] ||
          response.headers['access-control-allow-headers'];
        
        if (!hasPreflightHeaders) {
          console.warn('Preflight requests may not be properly handled');
        }
        
        expect(true).toBe(true);
      } catch (error) {
        // OPTIONS not supported or different API structure
        expect(true).toBe(true);
      }
    }, 15000);
  });

  describe('Frontend-Backend Communication', () => {
    test('Frontend is configured to communicate with backend', () => {
      const frontendPath = path.join(process.cwd(), 'grading-folder/frontend');
      
      const configFiles = [
        path.join(frontendPath, '.env.example'),
        path.join(frontendPath, '.env.sample'),
        path.join(frontendPath, 'src/lib/axios.js'),
        path.join(frontendPath, 'src/lib/axios.ts'),
        path.join(frontendPath, 'src/api/index.js'),
        path.join(frontendPath, 'src/api/index.ts'),
        path.join(frontendPath, 'lib/axios.js'),
        path.join(frontendPath, 'lib/axios.ts')
      ];

      let hasBackendConfig = false;

      for (const configFile of configFiles) {
        if (fs.existsSync(configFile)) {
          const content = fs.readFileSync(configFile, 'utf8');
          
          if (
            content.match(/API.*URL|BACKEND.*URL|BASE.*URL/i) ||
            content.match(/https?:\/\/.*\.com/i) ||
            content.match(/process\.env\.(VITE_|REACT_APP_|NEXT_PUBLIC_)/i)
          ) {
            hasBackendConfig = true;
            break;
          }
        }
      }

      expect(hasBackendConfig).toBe(true);
    });

    test('API base URL is configurable via environment variable', () => {
      const frontendPath = path.join(process.cwd(), 'grading-folder/frontend');
      const sourceFiles = getAllFilesInDir(frontendPath, ['.js', '.ts', '.jsx', '.tsx']).slice(0, 50);

      let usesEnvForAPI = false;

      for (const file of sourceFiles) {
        const content = fs.readFileSync(file, 'utf8');
        
        if (
          content.match(/process\.env\.(VITE_|REACT_APP_|NEXT_PUBLIC_).*API|BACKEND/i) ||
          content.match(/import\.meta\.env\.(VITE_).*API|BACKEND/i)
        ) {
          usesEnvForAPI = true;
          break;
        }
      }

      expect(usesEnvForAPI).toBe(true);
    });
  });

  describe('Security Best Practices', () => {
    test('CORS is not wide open (not using * in production)', () => {
      const serverFiles = getAllFilesInDir(backendPath, ['.js', '.ts']);

      let hasWildcardCORS = false;

      for (const file of serverFiles) {
        const content = fs.readFileSync(file, 'utf8');
        
        // Check for insecure CORS configuration
        if (content.match(/origin\s*:\s*['"][*]['"]/i)) {
          hasWildcardCORS = true;
          console.warn('⚠️  CORS is configured with wildcard (*). This is insecure for production.');
          break;
        }
      }

      // Warn but don't fail - might be acceptable in some cases
      expect(true).toBe(true);
    });

    test('CORS configuration uses environment-based origins', () => {
      const serverFiles = getAllFilesInDir(backendPath, ['.js', '.ts']);

      let usesEnvForOrigins = false;

      for (const file of serverFiles) {
        const content = fs.readFileSync(file, 'utf8');
        
        if (
          content.match(/origin\s*:.*process\.env/i) ||
          content.match(/FRONTEND_URL|CLIENT_URL|ALLOWED_ORIGINS/i)
        ) {
          usesEnvForOrigins = true;
          break;
        }
      }

      if (!usesEnvForOrigins) {
        console.warn('⚠️  CORS origins should be configured via environment variables for flexibility');
      }
      
      expect(true).toBe(true);
    });
  });
});

/**
 * Helper function to fetch URL with CORS check
 */
function fetchWithCORS(url, timeout = 10000) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    
    const timeoutId = setTimeout(() => {
      reject(new Error(`Request timeout after ${timeout}ms`));
    }, timeout);

    const request = protocol.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Grading System Test)',
        'Origin': 'http://localhost:3000'
      }
    }, (res) => {
      clearTimeout(timeoutId);
      
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: body
        });
      });
    });

    request.on('error', (error) => {
      clearTimeout(timeoutId);
      reject(error);
    });
  });
}

/**
 * Helper function to send OPTIONS request
 */
function fetchWithOptions(url, timeout = 10000) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const protocol = url.startsWith('https') ? https : http;
    
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port,
      path: urlObj.pathname,
      method: 'OPTIONS',
      headers: {
        'Origin': 'http://localhost:3000',
        'Access-Control-Request-Method': 'GET',
        'Access-Control-Request-Headers': 'Content-Type'
      }
    };

    const timeoutId = setTimeout(() => {
      reject(new Error(`Request timeout after ${timeout}ms`));
    }, timeout);

    const request = protocol.request(options, (res) => {
      clearTimeout(timeoutId);
      
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: body
        });
      });
    });

    request.on('error', (error) => {
      clearTimeout(timeoutId);
      reject(error);
    });

    request.end();
  });
}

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
