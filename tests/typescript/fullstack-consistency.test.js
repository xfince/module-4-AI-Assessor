/**
 * tests/typescript/fullstack-consistency.test.js
 * 
 * Tests TypeScript consistency between frontend and backend
 * Criterion 1: TypeScript Full-Stack Implementation
 */

const fs = require('fs');
const path = require('path');

describe('TypeScript Full-Stack Consistency - Criterion 1', () => {
  const frontendPath = path.join(process.cwd(), 'grading-folder/frontend');
  const backendPath = path.join(process.cwd(), 'grading-folder/backend');

  describe('Shared Types & Interfaces', () => {
    test('Shared types folder exists or types are exported from backend', () => {
      const sharedTypesPath = path.join(process.cwd(), 'grading-folder/shared/types');
      const typesPath = path.join(process.cwd(), 'grading-folder/types');
      const backendTypesPath = path.join(backendPath, 'types');
      const backendModelsPath = path.join(backendPath, 'models');

      const hasSharedTypes = 
        fs.existsSync(sharedTypesPath) ||
        fs.existsSync(typesPath) ||
        fs.existsSync(backendTypesPath) ||
        fs.existsSync(backendModelsPath);

      expect(hasSharedTypes).toBe(true);
    });

    test('Core entity interfaces exist (User, Course, Lesson, etc.)', () => {
      const searchPaths = [
        path.join(process.cwd(), 'grading-folder/shared/types'),
        path.join(process.cwd(), 'grading-folder/types'),
        path.join(backendPath, 'types'),
        path.join(backendPath, 'models'),
        path.join(backendPath, 'src/types'),
        path.join(backendPath, 'src/models'),
        path.join(frontendPath, 'types'),
        path.join(frontendPath, 'src/types')
      ];

      let foundEntityDefinitions = false;
      const entityPatterns = [
        /interface\s+(User|Student|Instructor|Course|Lesson)\s*\{/,
        /type\s+(User|Student|Instructor|Course|Lesson)\s*=/,
        /class\s+(User|Student|Instructor|Course|Lesson)\s*\{/
      ];

      for (const searchPath of searchPaths) {
        if (fs.existsSync(searchPath)) {
          const files = getAllTypeScriptFiles(searchPath);
          
          for (const file of files) {
            const content = fs.readFileSync(file, 'utf8');
            
            if (entityPatterns.some(pattern => pattern.test(content))) {
              foundEntityDefinitions = true;
              break;
            }
          }
          
          if (foundEntityDefinitions) break;
        }
      }

      expect(foundEntityDefinitions).toBe(true);
    });

    test('Role-based typing exists for Student and Instructor users', () => {
      const searchPaths = [
        path.join(process.cwd(), 'grading-folder/shared/types'),
        path.join(process.cwd(), 'grading-folder/types'),
        path.join(backendPath, 'types'),
        path.join(backendPath, 'models'),
        path.join(backendPath, 'src/types'),
        path.join(backendPath, 'src/models'),
        path.join(frontendPath, 'types'),
        path.join(frontendPath, 'src/types')
      ];

      let foundRoleTypes = false;
      const rolePatterns = [
        /enum\s+\w*Role\w*/,
        /type\s+\w*Role\w*\s*=\s*['"]student['"]|['"]instructor['"]/i,
        /interface\s+(Student|Instructor)/,
        /role\s*:\s*['"]student['"]|['"]instructor['"]/i,
        /'student'\s*\|\s*'instructor'/,
        /"student"\s*\|\s*"instructor"/
      ];

      for (const searchPath of searchPaths) {
        if (fs.existsSync(searchPath)) {
          const files = getAllTypeScriptFiles(searchPath);
          
          for (const file of files) {
            const content = fs.readFileSync(file, 'utf8');
            
            if (rolePatterns.some(pattern => pattern.test(content))) {
              foundRoleTypes = true;
              break;
            }
          }
          
          if (foundRoleTypes) break;
        }
      }

      expect(foundRoleTypes).toBe(true);
    });
  });

  describe('API Response Type Consistency', () => {
    test('Generic API response interfaces exist (e.g., ApiResponse<T>)', () => {
      const searchPaths = [
        path.join(process.cwd(), 'grading-folder/shared/types'),
        path.join(process.cwd(), 'grading-folder/types'),
        path.join(backendPath, 'types'),
        path.join(backendPath, 'src/types'),
        path.join(frontendPath, 'types'),
        path.join(frontendPath, 'src/types'),
        path.join(frontendPath, 'lib'),
        path.join(backendPath, 'utils')
      ];

      let foundGenericInterfaces = false;
      const genericPatterns = [
        /interface\s+\w*Response\w*<T>/,
        /type\s+\w*Response\w*<T>\s*=/,
        /interface\s+\w*Api\w*<T>/,
        /type\s+\w*Api\w*<T>\s*=/
      ];

      for (const searchPath of searchPaths) {
        if (fs.existsSync(searchPath)) {
          const files = getAllTypeScriptFiles(searchPath);
          
          for (const file of files) {
            const content = fs.readFileSync(file, 'utf8');
            
            if (genericPatterns.some(pattern => pattern.test(content))) {
              foundGenericInterfaces = true;
              break;
            }
          }
          
          if (foundGenericInterfaces) break;
        }
      }

      expect(foundGenericInterfaces).toBe(true);
    });

    test('Frontend API calls use typed response interfaces', () => {
      const frontendApiPaths = [
        path.join(frontendPath, 'services'),
        path.join(frontendPath, 'api'),
        path.join(frontendPath, 'lib'),
        path.join(frontendPath, 'src/services'),
        path.join(frontendPath, 'src/api'),
        path.join(frontendPath, 'src/lib')
      ];

      let foundTypedApiCalls = false;

      for (const apiPath of frontendApiPaths) {
        if (fs.existsSync(apiPath)) {
          const files = getAllTypeScriptFiles(apiPath);
          
          for (const file of files) {
            const content = fs.readFileSync(file, 'utf8');
            
            // Look for typed axios/fetch calls
            if (
              content.match(/axios\.<get|post|put|delete>.*<\w+>/i) ||
              content.match(/fetch.*as\s+\w+/i) ||
              content.match(/:\s*Promise<\w+>/i) ||
              content.match(/Response<\w+>/i)
            ) {
              foundTypedApiCalls = true;
              break;
            }
          }
          
          if (foundTypedApiCalls) break;
        }
      }

      expect(foundTypedApiCalls).toBe(true);
    });
  });

  describe('Type Safety Between Frontend and Backend', () => {
    test('Backend API endpoints have typed request/response objects', () => {
      const backendPaths = [
        path.join(backendPath, 'routes'),
        path.join(backendPath, 'controllers'),
        path.join(backendPath, 'src/routes'),
        path.join(backendPath, 'src/controllers')
      ];

      let foundTypedEndpoints = false;

      for (const backendDir of backendPaths) {
        if (fs.existsSync(backendDir)) {
          const files = getAllTypeScriptFiles(backendDir);
          
          for (const file of files) {
            const content = fs.readFileSync(file, 'utf8');
            
            // Look for typed Express request/response
            if (
              content.match(/Request<.*>/) ||
              content.match(/Response<.*>/) ||
              content.match(/req:\s*Request/) ||
              content.match(/res:\s*Response/) ||
              content.match(/req\.body:\s*\w+/)
            ) {
              foundTypedEndpoints = true;
              break;
            }
          }
          
          if (foundTypedEndpoints) break;
        }
      }

      expect(foundTypedEndpoints).toBe(true);
    });

    test('TypeScript prevents common development-time errors', () => {
      const frontendPath = path.join(process.cwd(), 'grading-folder/frontend');
      const backendPath = path.join(process.cwd(), 'grading-folder/backend');

      // Check for presence of TypeScript features that prevent errors
      let hasErrorPrevention = false;
      
      const allTsFiles = [
        ...getAllTypeScriptFiles(frontendPath),
        ...getAllTypeScriptFiles(backendPath)
      ];

      for (const file of allTsFiles) {
        const content = fs.readFileSync(file, 'utf8');
        
        // Look for TypeScript features that prevent errors
        if (
          content.match(/interface\s+\w+/) || // Interfaces
          content.match(/type\s+\w+\s*=/) || // Type aliases
          content.match(/:\s*\w+(\[\])?/) || // Type annotations
          content.match(/\?\s*:/) || // Optional properties
          content.match(/enum\s+\w+/) // Enums
        ) {
          hasErrorPrevention = true;
          break;
        }
      }

      expect(hasErrorPrevention).toBe(true);
    });
  });
});

/**
 * Helper function to get all TypeScript files recursively
 */
function getAllTypeScriptFiles(dir, fileList = []) {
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
          // Skip node_modules and build directories
          if (!['node_modules', 'dist', 'build', '.next', 'coverage'].includes(file)) {
            getAllTypeScriptFiles(filePath, fileList);
          }
        } else if (file.endsWith('.ts') || file.endsWith('.tsx')) {
          fileList.push(filePath);
        }
      } catch (error) {
        // Skip files that can't be accessed
      }
    });
  } catch (error) {
    // Skip directories that can't be read
  }

  return fileList;
}
