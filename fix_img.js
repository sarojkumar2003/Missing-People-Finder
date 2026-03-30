const fs = require('fs');
const path = 'c:/Users/Acer/OneDrive/Desktop/people_finder/client/src/pages/police/CaseDetails.jsx';
let content = fs.readFileSync(path, 'utf8');

// Split into lines and find the broken line
const lines = content.split('\n');
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('getPhotoUrl(caseData.photo)') && lines[i].includes('onError')) {
    console.log('Found broken line at:', i + 1);
    console.log('Content:', JSON.stringify(lines[i]));
    // Replace just this one line with properly formatted img opening (onError separate)
    lines[i] = '                       src={getPhotoUrl(caseData.photo)}';
    // Check if the next line has alt and insert onError after className
    // Find className line and insert onError after it
    for (let j = i; j < i + 5; j++) {
      if (lines[j] && lines[j].includes('group-hover:scale-105')) {
        lines[j] = lines[j].replace(/(\s*\/>)$/, '').trimEnd();
        lines[j] += '\n                       onError={e => { e.target.style.display = \'none\'; }}\n                     />';
        break;
      }
    }
    break;
  }
}

const result = lines.join('\n');
fs.writeFileSync(path, result, 'utf8');
console.log('Done!');
