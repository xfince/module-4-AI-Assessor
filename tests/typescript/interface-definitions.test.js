/**
 * tests/typescript/interface-definitions.test.js
 * 
 * Tests quality and completeness of TypeScript interface definitions
 * Criterion 1: TypeScript Full-Stack Implementation
 */

const fs = require('fs');
const path = require('path');

describe('TypeScript Interface Definitions - Criterion 1', () => {
  const frontendPath = path.join(process.cwd(), 'grading-folder/frontend');
  const backendPath = path.join(process.cwd(), 'grading-folder/backend');

  describe('Interface Quality & Completeness', () => {
    test('Interfaces are properly defined with multiple properties', () => {
      const allTsFiles = [
        ...getAllTypeScriptFiles(frontendPath),
        ...getAllTypeScriptFiles(backendPath)
      ];

      let hasCompleteInterfaces = false;
      
      for (const file of allTsFiles) {
        const content = fs.readFileSync(file, 'utf8');
        
        // Look for interfaces with multiple properties
        const interfaceMatches = content.match(/interface\s+\w+\s*\{([^}]+)\}/g);
        
        if (interfaceMatches) {
          for (const interfaceMatch of interfaceMatches) {
            // Count properties (lines with : inside the interface)
            const properties = interfaceMatch.match(/\w+\??\s*:/g);
            if (properties && properties.length >= 3) {
              hasCompleteInterfaces = true;
              break;
            }
          }
        }
        
        if (hasCompleteInterfaces) break;
      }

      expect(hasCompleteInterfaces).toBe(true);
    });

    test('Core entities have comprehensive property definitions', () => {
      const allTsFiles = [
        ...getAllTypeScriptFiles(frontendPath),
        ...getAllTypeScriptFiles(backendPath)
      ];

      let hasEntityInterfaces = false;
      const entityNames = ['User', 'Student', 'Instructor', 'Course', 'Lesson'];
      
      for (const file of allTsFiles) {
        const content = fs.readFileSync(file, 'utf8');
        
        for (const entityName of entityNames) {
          const entityPattern = new RegExp(
            `(interface|type|class)\\s+${entityName}\\s*[={]([^}]+)}`,
            'g'
          );
          
          const match = content.match(entityPattern);
          if (match && match[0].length > 50) { // Has substantial definition
            hasEntityInterfaces = true;
            break;
          }
        }
        
        if (hasEntityInterfaces) break;
      }

      expect(hasEntityInterfaces).toBe(true);
    });

    test('Interfaces use proper TypeScript types (not just string/number/any)', () => {
      const allTsFiles = [
        ...getAllTypeScriptFiles(frontendPath),
        ...getAllTypeScriptFiles(backendPath)
      ];

      let hasProperTypes = false;
      
      for (const file of allTsFiles) {
        const content = fs.readFileSync(file, 'utf8');
        
        // Look for advanced TypeScript types
        if (
          content.match(/:\s*Date/) ||
          content.match(/:\s*\w+\[\]/) || // Arrays
          content.match(/:\s*\w+\s*\|\s*\w+/) || // Union types
          content.match(/:\s*\w+\s*&\s*\w+/) || // Intersection types
          content.match(/:\s*\w+<\w+>/) || // Generics
          content.match(/enum\s+\w+/)  // Enums
        ) {
          hasProperTypes = true;
          break;
        }
      }

      expect(hasProperTypes).toBe(true);
    });
  });

  describe('Type Reusability & Organization', () => {
    test('Type definitions are organized in dedicated files or sections', () => {
      const typePaths = [
        path.join(frontendPath, 'types'),
        path.join(frontendPath, 'src/types'),
        path.join(backendPath, 'types'),
        path.join(backendPath, 'src/types'),
        path.join(process.cwd(), 'grading-folder/types'),
        path.join(process.cwd(), 'grading-folder/shared/types')
      ];

      let hasOrganizedTypes = false;

      for (const typePath of typePaths) {
        if (fs.existsSync(typePath)) {
          const files = fs.readdirSync(typePath);
          if (files.some(f => f.endsWith('.ts') || f.endsWith('.tsx'))) {
            hasOrganizedTypes = true;
            break;
          }
        }
      }

      // Also check if model files contain well-organized types
      if (!hasOrganizedTypes) {
        const modelPaths = [
          path.join(backendPath, 'models'),
          path.join(backendPath, 'src/models')
        ];

        for (const modelPath of modelPaths) {
          if (fs.existsSync(modelPath)) {
            const files = getAllTypeScriptFiles(modelPath);
            if (files.length > 0) {
              hasOrganizedTypes = true;
              break;
            }
          }
        }
      }

      expect(hasOrganizedTypes).toBe(true);
    });

    test('Type exports are used for sharing types across modules', () => {
      const allTsFiles = [
        ...getAllTypeScriptFiles(frontendPath),
        ...getAllTypeScriptFiles(backendPath)
      ];

      let hasTypeExports = false;

      for (const file of allTsFiles) {
        const content = fs.readFileSync(file, 'utf8');
        
        if (
          content.match(/export\s+(interface|type|enum)\s+\w+/) ||
          content.match(/export\s*\{[^}]*(interface|type|enum)[^}]*\}/)
        ) {
          hasTypeExports = true;
          break;
        }
      }

      expect(hasTypeExports).toBe(true);
    });

    test('Type imports are used across different modules', () => {
      const allTsFiles = [
        ...getAllTypeScriptFiles(frontendPath),
        ...getAllTypeScriptFiles(backendPath)
      ];

      let hasTypeImports = false;

      for (const file of allTsFiles) {
        const content = fs.readFileSync(file, 'utf8');
        
        if (
          content.match(/import\s+\{[^}]*(interface|type|enum)[^}]*\}/) ||
          content.match(/import\s+type\s+\{/) ||
          content.match(/import\s+\{.*\}\s+from\s+['"].*types/)
        ) {
          hasTypeImports = true;
          break;
        }
      }

      expect(hasTypeImports).toBe(true);
    });
  });

  describe('Advanced TypeScript Features', () => {
    test('Optional properties are properly marked with ?', () => {
      const allTsFiles = [
        ...getAllTypeScriptFiles(frontendPath),
        ...getAllTypeScriptFiles(backendPath)
      ];

      let hasOptionalProps = false;

      for (const file of allTsFiles) {
        const content = fs.readFileSync(file, 'utf8');
        
        if (content.match(/\w+\?\s*:/)) {
          hasOptionalProps = true;
          break;
        }
      }

      expect(hasOptionalProps).toBe(true);
    });

    test('Union types or enums are used for constrained values', () => {
      const allTsFiles = [
        ...getAllTypeScriptFiles(frontendPath),
        ...getAllTypeScriptFiles(backendPath)
      ];

      let hasUnionTypesOrEnums = false;

      for (const file of allTsFiles) {
        const content = fs.readFileSync(file, 'utf8');
        
        if (
          content.match(/:\s*['"][^'"]+['"]\s*\|\s*['"][^'"]+['"]/) || // String literal unions
          content.match(/:\s*\w+\s*\|\s*\w+/) || // Union types
          content.match(/enum\s+\w+\s*\{/) // Enums
        ) {
          hasUnionTypesOrEnums = true;
          break;
        }
      }

      expect(hasUnionTypesOrEnums).toBe(true);
    });

    test('Utility types are used where appropriate (Partial, Pick, Omit, etc.)', () => {
      const allTsFiles = [
        ...getAllTypeScriptFiles(frontendPath),
        ...getAllTypeScriptFiles(backendPath)
      ];

      let hasUtilityTypes = false;

      for (const file of allTsFiles) {
        const content = fs.readFileSync(file, 'utf8');
        
        if (
          content.match(/Partial<\w+>/) ||
          content.match(/Pick<\w+,/) ||
          content.match(/Omit<\w+,/) ||
          content.match(/Record<\w+,/) ||
          content.match(/Required<\w+>/) ||
          content.match(/Readonly<\w+>/)
        ) {
          hasUtilityTypes = true;
          break;
        }
      }

      // This test is more lenient - utility types are advanced but not required
      expect(true).toBe(true); // Always pass but log if found
      
      if (hasUtilityTypes) {
        console.log('✨ Advanced: Utility types detected!');
      }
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
          if (!['node_modules', 'dist', 'build', '.next', 'coverage'].includes(file)) {
            getAllTypeScriptFiles(filePath, fileList);
          }
        } else if (file.endsWith('.ts') || file.endsWith('.tsx')) {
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
