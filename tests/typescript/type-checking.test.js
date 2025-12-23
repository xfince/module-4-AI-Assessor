/**
 * tests/typescript/type-checking.test.js
 * 
 * Tests TypeScript implementation quality across the full stack
 * Criterion 1: TypeScript Full-Stack Implementation
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

describe('TypeScript Type Checking - Criterion 1', () => {
  const frontendPath = path.join(process.cwd(), 'grading-folder/frontend');
  const backendPath = path.join(process.cwd(), 'grading-folder/backend');

  describe('TypeScript Configuration', () => {
    test('Frontend has TypeScript configuration file (tsconfig.json)', () => {
      const tsconfigPath = path.join(frontendPath, 'tsconfig.json');
      expect(fs.existsSync(tsconfigPath)).toBe(true);

      if (fs.existsSync(tsconfigPath)) {
        const tsconfig = JSON.parse(fs.readFileSync(tsconfigPath, 'utf8'));
        expect(tsconfig.compilerOptions).toBeDefined();
      }
    });

    test('Backend has TypeScript configuration file (tsconfig.json)', () => {
      const tsconfigPath = path.join(backendPath, 'tsconfig.json');
      expect(fs.existsSync(tsconfigPath)).toBe(true);

      if (fs.existsSync(tsconfigPath)) {
        const tsconfig = JSON.parse(fs.readFileSync(tsconfigPath, 'utf8'));
        expect(tsconfig.compilerOptions).toBeDefined();
      }
    });

    test('TypeScript strict mode is enabled (recommended)', () => {
      const frontendTsconfig = path.join(frontendPath, 'tsconfig.json');
      const backendTsconfig = path.join(backendPath, 'tsconfig.json');

      let strictEnabled = false;

      if (fs.existsSync(frontendTsconfig)) {
        const config = JSON.parse(fs.readFileSync(frontendTsconfig, 'utf8'));
        if (config.compilerOptions?.strict === true) strictEnabled = true;
      }

      if (fs.existsSync(backendTsconfig)) {
        const config = JSON.parse(fs.readFileSync(backendTsconfig, 'utf8'));
        if (config.compilerOptions?.strict === true) strictEnabled = true;
      }

      expect(strictEnabled).toBe(true);
    });
  });

  describe('TypeScript File Presence', () => {
    test('Frontend uses TypeScript files (.ts or .tsx)', () => {
      if (!fs.existsSync(frontendPath)) {
        console.warn('Frontend folder not found');
        return;
      }

      const tsFiles = findFilesWithExtensions(frontendPath, ['.ts', '.tsx']);
      expect(tsFiles.length).toBeGreaterThan(0);
    });

    test('Backend uses TypeScript files (.ts)', () => {
      if (!fs.existsSync(backendPath)) {
        console.warn('Backend folder not found');
        return;
      }

      const tsFiles = findFilesWithExtensions(backendPath, ['.ts']);
      expect(tsFiles.length).toBeGreaterThan(0);
    });

    test('TypeScript usage ratio is significant (>50% of code files)', () => {
      const frontendTsFiles = fs.existsSync(frontendPath) 
        ? findFilesWithExtensions(frontendPath, ['.ts', '.tsx']) 
        : [];
      const frontendJsFiles = fs.existsSync(frontendPath)
        ? findFilesWithExtensions(frontendPath, ['.js', '.jsx'])
        : [];
      
      const backendTsFiles = fs.existsSync(backendPath)
        ? findFilesWithExtensions(backendPath, ['.ts'])
        : [];
      const backendJsFiles = fs.existsSync(backendPath)
        ? findFilesWithExtensions(backendPath, ['.js'])
        : [];

      const totalTsFiles = frontendTsFiles.length + backendTsFiles.length;
      const totalJsFiles = frontendJsFiles.length + backendJsFiles.length;
      const totalFiles = totalTsFiles + totalJsFiles;

      if (totalFiles === 0) {
        throw new Error('No TypeScript or JavaScript files found');
      }

      const tsRatio = totalTsFiles / totalFiles;
      expect(tsRatio).toBeGreaterThanOrEqual(0.5);
    });
  });

  describe('TypeScript Compilation', () => {
    test('Frontend TypeScript compiles without errors', () => {
      const tsconfigPath = path.join(frontendPath, 'tsconfig.json');
      
      if (!fs.existsSync(tsconfigPath)) {
        console.warn('Frontend tsconfig.json not found, skipping compilation test');
        return;
      }

      try {
        // Run tsc --noEmit to check for type errors without generating files
        execSync('npx tsc --noEmit', {
          cwd: frontendPath,
          stdio: 'pipe',
          encoding: 'utf8'
        });
        expect(true).toBe(true);
      } catch (error) {
        const errorOutput = error.stdout || error.stderr || '';
        // Allow the test to pass if tsc is not installed but fail on actual type errors
        if (errorOutput.includes('command not found') || errorOutput.includes('not recognized')) {
          console.warn('TypeScript compiler not found, skipping compilation test');
          return;
        }
        throw new Error(`TypeScript compilation failed: ${errorOutput.substring(0, 500)}`);
      }
    });

    test('Backend TypeScript compiles without errors', () => {
      const tsconfigPath = path.join(backendPath, 'tsconfig.json');
      
      if (!fs.existsSync(tsconfigPath)) {
        console.warn('Backend tsconfig.json not found, skipping compilation test');
        return;
      }

      try {
        execSync('npx tsc --noEmit', {
          cwd: backendPath,
          stdio: 'pipe',
          encoding: 'utf8'
        });
        expect(true).toBe(true);
      } catch (error) {
        const errorOutput = error.stdout || error.stderr || '';
        if (errorOutput.includes('command not found') || errorOutput.includes('not recognized')) {
          console.warn('TypeScript compiler not found, skipping compilation test');
          return;
        }
        throw new Error(`TypeScript compilation failed: ${errorOutput.substring(0, 500)}`);
      }
    });
  });

  describe('Type Safety Indicators', () => {
    test('Minimal usage of "any" type in TypeScript files', () => {
      const frontendTsFiles = fs.existsSync(frontendPath)
        ? findFilesWithExtensions(frontendPath, ['.ts', '.tsx'])
        : [];
      const backendTsFiles = fs.existsSync(backendPath)
        ? findFilesWithExtensions(backendPath, ['.ts'])
        : [];

      const allTsFiles = [...frontendTsFiles, ...backendTsFiles];
      
      if (allTsFiles.length === 0) {
        throw new Error('No TypeScript files found to analyze');
      }

      let totalAnyCount = 0;
      let totalLines = 0;

      allTsFiles.forEach(file => {
        const content = fs.readFileSync(file, 'utf8');
        const lines = content.split('\n');
        totalLines += lines.length;

        // Count 'any' occurrences (excluding comments)
        const anyMatches = content.match(/:\s*any\b/g) || [];
        totalAnyCount += anyMatches.length;
      });

      // Allow up to 5% of lines to have 'any' type
      const anyRatio = totalAnyCount / totalLines;
      expect(anyRatio).toBeLessThan(0.05);
    });

    test('TypeScript files have type annotations (not just implicit any)', () => {
      const frontendTsFiles = fs.existsSync(frontendPath)
        ? findFilesWithExtensions(frontendPath, ['.ts', '.tsx'])
        : [];
      const backendTsFiles = fs.existsSync(backendPath)
        ? findFilesWithExtensions(backendPath, ['.ts'])
        : [];

      const allTsFiles = [...frontendTsFiles, ...backendTsFiles];
      
      if (allTsFiles.length === 0) {
        throw new Error('No TypeScript files found to analyze');
      }

      let hasTypeAnnotations = false;

      allTsFiles.forEach(file => {
        const content = fs.readFileSync(file, 'utf8');
        
        // Look for type annotations patterns
        if (
          content.match(/:\s*\w+(\[\])?(\s*\|\s*\w+)*\s*[;,=\)]/g) || // variable/parameter types
          content.match(/interface\s+\w+/g) || // interfaces
          content.match(/type\s+\w+\s*=/g) || // type aliases
          content.match(/<\w+>/g) // generics
        ) {
          hasTypeAnnotations = true;
        }
      });

      expect(hasTypeAnnotations).toBe(true);
    });
  });
});

/**
 * Helper function to find files with specific extensions recursively
 */
function findFilesWithExtensions(dir, extensions, fileList = []) {
  if (!fs.existsSync(dir)) {
    return fileList;
  }

  const files = fs.readdirSync(dir);

  files.forEach(file => {
    const filePath = path.join(dir, file);
    
    try {
      const stat = fs.statSync(filePath);
      
      if (stat.isDirectory()) {
        // Skip node_modules, dist, build directories
        if (!['node_modules', 'dist', 'build', '.next', 'coverage'].includes(file)) {
          findFilesWithExtensions(filePath, extensions, fileList);
        }
      } else {
        const ext = path.extname(file);
        if (extensions.includes(ext)) {
          fileList.push(filePath);
        }
      }
    } catch (error) {
      // Skip files that can't be accessed
      console.warn(`Warning: Cannot access ${filePath}`);
    }
  });

  return fileList;
}
