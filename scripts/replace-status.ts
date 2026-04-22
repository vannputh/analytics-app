import * as fs from 'fs';
import * as path from 'path';

const projectRoot = process.cwd();

const targetDirs = [
  'apps',
  'app',
  'lib',
  'features',
  'packages',
  'components',
];

const extensions = ['.ts', '.tsx'];

function crawl(dir: string) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      if (!fullPath.includes('node_modules') && !fullPath.includes('.next') && !fullPath.includes('.expo')) {
        crawl(fullPath);
      }
    } else if (extensions.includes(path.extname(fullPath))) {
      processFile(fullPath);
    }
  }
}

function processFile(filePath: string) {
  if (filePath.endsWith('packages/domain/src/types.ts')) return; // Already updated manually
  
  let content = fs.readFileSync(filePath, 'utf8');
  let newContent = content;

  // Exact quote replacements to avoid replacing randomly appearing english words
  // Types
  newContent = newContent.replace(/"Finished"/g, '"watched"');
  newContent = newContent.replace(/'Finished'/g, "'watched'");

  newContent = newContent.replace(/"Watching"/g, '"watching"');
  newContent = newContent.replace(/'Watching'/g, "'watching'");

  newContent = newContent.replace(/"Currently Watching"/g, '"watching"');
  newContent = newContent.replace(/'Currently Watching'/g, "'watching'");

  newContent = newContent.replace(/"On Hold"/g, '"on hold"');
  newContent = newContent.replace(/'On Hold'/g, "'on hold'");

  newContent = newContent.replace(/"Plan to Watch"/g, '"planned"');
  newContent = newContent.replace(/'Plan to Watch'/g, "'planned'");

  newContent = newContent.replace(/"Planned"/g, '"planned"');
  newContent = newContent.replace(/'Planned'/g, "'planned'");

  newContent = newContent.replace(/"Dropped"/g, '"dropped"');
  newContent = newContent.replace(/'Dropped'/g, "'dropped'");

  // Fix media types area if they use "paused"
  newContent = newContent.replace(/"paused"/g, '"on hold"');
  newContent = newContent.replace(/'paused'/g, "'on hold'");

  // Specific check for arrays or objects
  if (content !== newContent) {
    fs.writeFileSync(filePath, newContent, 'utf8');
    console.log(`Updated: ${filePath}`);
  }
}

for (const dir of targetDirs) {
  const fullDirPath = path.join(projectRoot, dir);
  if (fs.existsSync(fullDirPath)) {
    crawl(fullDirPath);
  }
}

console.log('Mass replacement complete!');
