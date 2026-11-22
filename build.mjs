import { readFileSync, writeFileSync } from 'node:fs';
const bundle = readFileSync('bundle.js', 'utf8').replaceAll('</script', '<\\/script');
writeFileSync('index.html', readFileSync('template.html', 'utf8').replace('/*BUNDLE*/', () => bundle));
