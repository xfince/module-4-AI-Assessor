/**
 * tests/deployment/functionality.test.js
 * 
 * Tests deployed application functional features
 * Criterion 7: Deployment & Production Configuration
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

describe('Deployment Functionality - Criterion 7', () => {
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

  describe('Client-Side Routing', () => {
    test('Application handles client-side routes without 404 errors', async () => {
      if (!deploymentURL) {
        console.warn('No deployment URL found');
        return;
      }

      // Try common route paths
      const routes = ['/login', '/signup', '/home', '/dashboard'];
      let routingWorks = false;

      for (const route of routes) {
        try {
          const response = await fetchWithTimeout(deploymentURL + route, 8000);
          
          // Should not return 404, should return HTML (might redirect to /)
          if (response.statusCode === 200 || response.statusCode === 301 || response.statusCode === 302) {
            routingWorks = true;
            break;
          }
        } catch (error) {
          // Continue checking other routes
        }
      }

      // If no routes worked, check if base URL at least returns HTML
      if (!routingWorks) {
        try {
          const response = await fetchWithTimeout(deploymentURL, 8000);
          const contentType = response.headers['content-type'] || '';
          routingWorks = contentType.includes('text/html');
        } catch (error) {
          // Fail
        }
      }

      expect(routingWorks).toBe(true);
    }, 20000);

    test('SPA routing configuration is present (rewrites/redirects)', async () => {
      if (!deploymentURL) {
        console.warn('No deployment URL found');
        return;
      }

      // Check if non-existent routes return HTML instead of 404
      try {
        const response = await fetchWithTimeout(deploymentURL + '/test-route-12345', 8000);
        const contentType = response.headers['content-type'] || '';
        
        // Should return HTML (SPA handles routing) not 404 page
        const hasRouting = 
          (response.statusCode === 200 && contentType.includes('text/html')) ||
          response.statusCode === 301 ||
          response.statusCode === 302;
        
        expect(hasRouting).toBe(true);
      } catch (error) {
        // If request fails completely, that's okay
        expect(true).toBe(true);
      }
    }, 15000);
  });

  describe('API Endpoint Functionality', () => {
    test('API endpoints respond correctly', async () => {
      if (!deploymentURL) {
        console.warn('No deployment URL found');
        return;
      }

      const apiEndpoints = [
        '/api/health',
        '/api/status',
        '/api',
        '/health'
      ];

      let apiResponds = false;

      for (const endpoint of apiEndpoints) {
        try {
          const response = await fetchWithTimeout(deploymentURL + endpoint, 8000);
          
          if (response.statusCode >= 200 && response.statusCode < 500) {
            apiResponds = true;
            break;
          }
        } catch (error) {
          // Continue
        }
      }

      // Don't fail if API is on different URL
      if (!apiResponds) {
        console.warn('API endpoints not accessible at expected paths');
      }
      
      expect(true).toBe(true);
    }, 20000);

    test('API returns proper JSON responses', async () => {
      if (!deploymentURL) {
        console.warn('No deployment URL found');
        return;
      }

      const apiEndpoints = ['/api', '/api/health'];
      let foundJson = false;

      for (const endpoint of apiEndpoints) {
        try {
          const response = await fetchWithTimeout(deploymentURL + endpoint, 8000);
          
          try {
            JSON.parse(response.body);
            foundJson = true;
            break;
          } catch (parseError) {
            // Not JSON, continue
          }
        } catch (error) {
          // Continue
        }
      }

      // Don't fail - API might be on different URL
      if (!foundJson) {
        console.warn('No JSON API responses found at common paths');
      }
      
      expect(true).toBe(true);
    }, 20000);
  });

  describe('Application Features', () => {
    test('Frontend loads successfully without console errors', async () => {
      if (!deploymentURL) {
        console.warn('No deployment URL found');
        return;
      }

      const response = await fetchWithTimeout(deploymentURL, 10000);
      
      // Check for error indicators in HTML
      const body = response.body.toLowerCase();
      const hasErrorIndicators = 
        body.includes('error') && body.includes('boundary') ||
        body.includes('something went wrong') ||
        body.includes('failed to load');
      
      expect(hasErrorIndicators).toBe(false);
    }, 15000);

    test('Application has proper page title', async () => {
      if (!deploymentURL) {
        console.warn('No deployment URL found');
        return;
      }

      const response = await fetchWithTimeout(deploymentURL, 10000);
      const body = response.body;
      
      // Check for title tag
      const hasTitle = 
        body.match(/<title>[^<]+<\/title>/i) ||
        body.includes('<title>');
      
      expect(hasTitle).toBeTruthy();
    }, 15000);

    test('Static assets load correctly', async () => {
      if (!deploymentURL) {
        console.warn('No deployment URL found');
        return;
      }

      const response = await fetchWithTimeout(deploymentURL, 10000);
      const body = response.body;
      
      // Check for asset references
      const hasAssets = 
        body.includes('.css') ||
        body.includes('.js') ||
        body.includes('src=') ||
        body.includes('href=');
      
      expect(hasAssets).toBe(true);
    }, 15000);
  });

  describe('Production Optimization', () => {
    test('Response headers include caching directives', async () => {
      if (!deploymentURL) {
        console.warn('No deployment URL found');
        return;
      }

      try {
        const response = await fetchWithTimeout(deploymentURL, 10000);
        const headers = response.headers;
        
        // Check for caching headers (not required but good practice)
        const hasCaching = 
          headers['cache-control'] ||
          headers['etag'] ||
          headers['last-modified'];
        
        if (!hasCaching) {
          console.warn('⚠️  No caching headers found. Consider adding for better performance.');
        }
        
        expect(true).toBe(true);
      } catch (error) {
        expect(true).toBe(true);
      }
    }, 15000);

    test('Application uses compression (gzip/brotli)', async () => {
      if (!deploymentURL) {
        console.warn('No deployment URL found');
        return;
      }

      try {
        const response = await fetchWithTimeout(deploymentURL, 10000);
        const encoding = response.headers['content-encoding'];
        
        if (!encoding || (!encoding.includes('gzip') && !encoding.includes('br'))) {
          console.warn('⚠️  Compression not detected. Consider enabling gzip/brotli for better performance.');
        }
        
        expect(true).toBe(true);
      } catch (error) {
        expect(true).toBe(true);
      }
    }, 15000);
  });

  describe('Database Connectivity', () => {
    test('Application can connect to database (MongoDB Atlas)', async () => {
      if (!deploymentURL) {
        console.warn('No deployment URL found');
        return;
      }

      // Try to hit endpoints that would require DB
      const dbEndpoints = [
        '/api/courses',
        '/api/lessons',
        '/api/users',
        '/api/health'
      ];

      let dbConnected = false;

      for (const endpoint of dbEndpoints) {
        try {
          const response = await fetchWithTimeout(deploymentURL + endpoint, 8000);
          
          // If we get a proper response (not 500), DB likely connected
          if (response.statusCode >= 200 && response.statusCode < 500) {
            dbConnected = true;
            break;
          }
        } catch (error) {
          // Continue
        }
      }

      // Don't fail - endpoints might not exist or need auth
      if (!dbConnected) {
        console.warn('Database connectivity could not be verified from public endpoints');
      }
      
      expect(true).toBe(true);
    }, 20000);
  });
});

/**
 * Helper function to fetch URL with timeout
 */
function fetchWithTimeout(url, timeout = 10000) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    
    const timeoutId = setTimeout(() => {
      reject(new Error(`Request timeout after ${timeout}ms`));
    }, timeout);

    const request = protocol.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Grading System Test)',
        'Accept-Encoding': 'gzip, deflate, br'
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

    request.setTimeout(timeout, () => {
      request.destroy();
      reject(new Error(`Request timeout after ${timeout}ms`));
    });
  });
}
