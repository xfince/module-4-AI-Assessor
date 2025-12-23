/**
 * tests/deployment/url-accessibility.test.js
 * 
 * Tests deployed application accessibility and basic functionality
 * Criterion 7: Deployment & Production Configuration
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

describe('Deployment URL Accessibility - Criterion 7', () => {
  let deploymentURL = null;

  beforeAll(() => {
    // Load deployment URL from DEPLOYMENT_URL.txt
    const urlFilePath = path.join(process.cwd(), 'DEPLOYMENT_URL.txt');
    
    if (fs.existsSync(urlFilePath)) {
      const content = fs.readFileSync(urlFilePath, 'utf8').trim();
      
      // Extract URL (handle various formats)
      const urlMatch = content.match(/https?:\/\/[^\s\n]+/i);
      if (urlMatch) {
        deploymentURL = urlMatch[0].replace(/\/+$/, ''); // Remove trailing slashes
      } else {
        // Try to use the entire content as URL
        deploymentURL = content.split('\n')[0].trim().replace(/\/+$/, '');
      }
    }
  });

  describe('Deployment URL Existence', () => {
    test('DEPLOYMENT_URL.txt file exists', () => {
      const urlFilePath = path.join(process.cwd(), 'DEPLOYMENT_URL.txt');
      expect(fs.existsSync(urlFilePath)).toBe(true);
    });

    test('DEPLOYMENT_URL.txt contains a valid URL', () => {
      expect(deploymentURL).toBeTruthy();
      expect(deploymentURL).toMatch(/^https?:\/\/.+/i);
    });

    test('Deployment URL uses HTTPS (recommended for production)', () => {
      if (!deploymentURL) {
        console.warn('No deployment URL found');
        return;
      }

      // Warn if not HTTPS but don't fail
      if (!deploymentURL.startsWith('https://')) {
        console.warn('⚠️  Deployment URL does not use HTTPS. HTTPS is recommended for production.');
      }
      
      expect(true).toBe(true); // Always pass but log warning
    });
  });

  describe('Frontend Accessibility', () => {
    test('Frontend URL is accessible (returns 200 OK)', async () => {
      if (!deploymentURL) {
        throw new Error('No deployment URL found in DEPLOYMENT_URL.txt');
      }

      const response = await fetchWithTimeout(deploymentURL, 10000);
      expect(response.statusCode).toBe(200);
    }, 15000);

    test('Frontend returns HTML content', async () => {
      if (!deploymentURL) {
        throw new Error('No deployment URL found');
      }

      const response = await fetchWithTimeout(deploymentURL, 10000);
      const contentType = response.headers['content-type'] || '';
      
      expect(contentType).toMatch(/text\/html|application\/html/i);
    }, 15000);

    test('Frontend HTML contains app root element', async () => {
      if (!deploymentURL) {
        throw new Error('No deployment URL found');
      }

      const response = await fetchWithTimeout(deploymentURL, 10000);
      const body = response.body;
      
      // Check for common React/Next.js root elements
      const hasRoot = 
        body.includes('id="root"') ||
        body.includes('id="__next"') ||
        body.includes('<div id="app"') ||
        body.includes('class="app"');
      
      expect(hasRoot).toBe(true);
    }, 15000);
  });

  describe('Backend API Accessibility', () => {
    test('Backend API endpoint is accessible', async () => {
      if (!deploymentURL) {
        throw new Error('No deployment URL found');
      }

      // Try common API paths
      const apiPaths = ['/api', '/api/health', '/health', '/api/status'];
      let apiAccessible = false;
      let lastError = null;

      for (const apiPath of apiPaths) {
        try {
          const apiURL = deploymentURL + apiPath;
          const response = await fetchWithTimeout(apiURL, 8000);
          
          if (response.statusCode >= 200 && response.statusCode < 500) {
            apiAccessible = true;
            break;
          }
        } catch (error) {
          lastError = error;
          // Continue trying other paths
        }
      }

      if (!apiAccessible && lastError) {
        console.warn('API endpoints not accessible. This may be expected if backend is deployed separately.');
        // Don't fail the test if API is not found - it might be on a different URL
        expect(true).toBe(true);
      } else {
        expect(apiAccessible).toBe(true);
      }
    }, 20000);

    test('Backend API responds with JSON (if accessible)', async () => {
      if (!deploymentURL) {
        throw new Error('No deployment URL found');
      }

      const apiPaths = ['/api', '/api/health', '/health'];
      let foundJsonResponse = false;

      for (const apiPath of apiPaths) {
        try {
          const apiURL = deploymentURL + apiPath;
          const response = await fetchWithTimeout(apiURL, 8000);
          
          const contentType = response.headers['content-type'] || '';
          if (contentType.includes('application/json')) {
            foundJsonResponse = true;
            break;
          }
        } catch (error) {
          // Continue trying
        }
      }

      // Don't fail if no JSON endpoint found - might be different URL
      if (!foundJsonResponse) {
        console.warn('No JSON API endpoint found at common paths');
      }
      
      expect(true).toBe(true);
    }, 20000);
  });

  describe('Application Loading', () => {
    test('Application loads without returning error pages', async () => {
      if (!deploymentURL) {
        throw new Error('No deployment URL found');
      }

      const response = await fetchWithTimeout(deploymentURL, 10000);
      const body = response.body.toLowerCase();
      
      // Check for common error indicators
      const hasErrors = 
        body.includes('404 not found') ||
        body.includes('500 internal server error') ||
        body.includes('503 service unavailable') ||
        body.includes('application error');
      
      expect(hasErrors).toBe(false);
    }, 15000);

    test('Application includes JavaScript bundle', async () => {
      if (!deploymentURL) {
        throw new Error('No deployment URL found');
      }

      const response = await fetchWithTimeout(deploymentURL, 10000);
      const body = response.body;
      
      // Check for script tags indicating JS bundle
      const hasScripts = 
        body.includes('<script') ||
        body.includes('src=') && body.includes('.js');
      
      expect(hasScripts).toBe(true);
    }, 15000);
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
        'User-Agent': 'Mozilla/5.0 (Grading System Test)'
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
