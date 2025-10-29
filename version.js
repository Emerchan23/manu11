#!/usr/bin/env node

/**
 * Script de Versionamento Automático para Docker
 * Sistema de Manutenção Hospitalar
 */

import fs from 'fs';
import path from 'path';

const VERSION_FILE = 'docker-version.json';

// Função para ler a versão atual
function getCurrentVersion() {
  try {
    if (fs.existsSync(VERSION_FILE)) {
      const versionData = JSON.parse(fs.readFileSync(VERSION_FILE, 'utf8'));
      return versionData.version;
    }
  } catch (error) {
    console.warn('⚠️  Erro ao ler versão atual:', error.message);
  }
  
  // Versão inicial se não existir arquivo
  return '1.0.0';
}

// Função para incrementar versão
function incrementVersion(version, type = 'patch') {
  const [major, minor, patch] = version.split('.').map(Number);
  
  switch (type) {
    case 'major':
      return `${major + 1}.0.0`;
    case 'minor':
      return `${major}.${minor + 1}.0`;
    case 'patch':
    default:
      return `${major}.${minor}.${patch + 1}`;
  }
}

// Função para salvar nova versão
function saveVersion(version) {
  const versionData = {
    version,
    timestamp: new Date().toISOString(),
    build: Date.now()
  };
  
  fs.writeFileSync(VERSION_FILE, JSON.stringify(versionData, null, 2));
  console.log(`✅ Nova versão salva: ${version}`);
}

// Função principal
function main() {
  const args = process.argv.slice(2);
  const command = args[0];
  const versionType = args[1] || 'patch';
  
  switch (command) {
    case 'get':
      console.log(getCurrentVersion());
      break;
      
    case 'increment':
      const currentVersion = getCurrentVersion();
      const newVersion = incrementVersion(currentVersion, versionType);
      saveVersion(newVersion);
      console.log(`📦 Versão incrementada: ${currentVersion} → ${newVersion}`);
      break;
      
    case 'set':
      if (!args[1]) {
        console.error('❌ Erro: Especifique a versão. Exemplo: node version.js set 2.0.0');
        process.exit(1);
      }
      saveVersion(args[1]);
      break;
      
    default:
      console.log(`
🔧 Script de Versionamento Docker - Sistema de Manutenção Hospitalar

Uso:
  node version.js get                    # Mostra versão atual
  node version.js increment [type]       # Incrementa versão (patch, minor, major)
  node version.js set <version>          # Define versão específica

Exemplos:
  node version.js get                    # 1.0.0
  node version.js increment patch        # 1.0.0 → 1.0.1
  node version.js increment minor        # 1.0.1 → 1.1.0
  node version.js increment major        # 1.1.0 → 2.0.0
  node version.js set 3.0.0             # Define como 3.0.0
      `);
  }
}

main();