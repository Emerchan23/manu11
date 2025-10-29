#!/usr/bin/env node

/**
 * 🔍 SCRIPT DE DIAGNÓSTICO PARA ZIMA OS
 * Verifica permissões e acesso ao diretório de upload
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🔍 DIAGNÓSTICO DO SISTEMA DE UPLOAD - ZIMA OS\n');
console.log('=' .repeat(60));

async function diagnosticZimaOS() {
  try {
    // 1. VERIFICAR ACESSO DO CONTAINER AO DIRETÓRIO
    console.log('\n1. 📁 VERIFICANDO ACESSO DO CONTAINER:');
    console.log('-'.repeat(40));
    
    try {
      const containerCheck = execSync('docker exec maintenance-app ls -la /app/public/uploads', { encoding: 'utf8' });
      console.log('✅ Container tem acesso ao diretório de uploads:');
      console.log(containerCheck);
    } catch (error) {
      console.log('❌ Container NÃO tem acesso ao diretório:');
      console.log(error.message);
    }

    // 2. VERIFICAR ESTRUTURA DE DIRETÓRIOS
    console.log('\n2. 🗂️ VERIFICANDO ESTRUTURA DE DIRETÓRIOS:');
    console.log('-'.repeat(40));
    
    try {
      const dirStructure = execSync('docker exec maintenance-app find /app/public/uploads -type d -exec ls -ld {} \\;', { encoding: 'utf8' });
      console.log('📂 Estrutura de diretórios:');
      console.log(dirStructure);
    } catch (error) {
      console.log('❌ Erro ao verificar estrutura:');
      console.log(error.message);
    }

    // 3. VERIFICAR PERMISSÕES
    console.log('\n3. 🔐 VERIFICANDO PERMISSÕES:');
    console.log('-'.repeat(40));
    
    try {
      const permissions = execSync('docker exec maintenance-app stat -c "%a %n %U:%G" /app/public/uploads', { encoding: 'utf8' });
      console.log('🔑 Permissões do diretório:');
      console.log(permissions);
    } catch (error) {
      console.log('❌ Erro ao verificar permissões:');
      console.log(error.message);
    }

    // 4. TESTAR CRIAÇÃO DE ARQUIVO
    console.log('\n4. ✍️ TESTANDO CRIAÇÃO DE ARQUIVO:');
    console.log('-'.repeat(40));
    
    try {
      const testFile = execSync('docker exec maintenance-app touch /app/public/uploads/test-write.txt', { encoding: 'utf8' });
      console.log('✅ Container pode criar arquivos no diretório');
      
      // Remover arquivo de teste
      execSync('docker exec maintenance-app rm -f /app/public/uploads/test-write.txt');
    } catch (error) {
      console.log('❌ Container NÃO pode criar arquivos:');
      console.log(error.message);
    }

    // 5. VERIFICAR PASTA LOGOS
    console.log('\n5. 🖼️ VERIFICANDO PASTA LOGOS:');
    console.log('-'.repeat(40));
    
    try {
      const logosDir = execSync('docker exec maintenance-app ls -la /app/public/uploads/logos', { encoding: 'utf8' });
      console.log('✅ Pasta logos existe:');
      console.log(logosDir);
    } catch (error) {
      console.log('⚠️ Pasta logos não existe ou sem acesso:');
      console.log(error.message);
      
      // Tentar criar pasta logos
      try {
        execSync('docker exec maintenance-app mkdir -p /app/public/uploads/logos');
        console.log('✅ Pasta logos criada com sucesso');
      } catch (createError) {
        console.log('❌ Erro ao criar pasta logos:');
        console.log(createError.message);
      }
    }

    // 6. VERIFICAR LOGS DA API
    console.log('\n6. 📋 VERIFICANDO LOGS DA API:');
    console.log('-'.repeat(40));
    
    try {
      const apiLogs = execSync('docker logs maintenance-app --tail=20 | grep -i "logo\\|upload\\|error"', { encoding: 'utf8' });
      console.log('📊 Logs relacionados ao upload:');
      console.log(apiLogs);
    } catch (error) {
      console.log('⚠️ Nenhum log específico encontrado ou erro:');
      console.log(error.message);
    }

    // 7. VERIFICAR VARIÁVEIS DE AMBIENTE
    console.log('\n7. 🌍 VERIFICANDO VARIÁVEIS DE AMBIENTE:');
    console.log('-'.repeat(40));
    
    try {
      const envVars = execSync('docker exec maintenance-app env | grep -E "UPLOAD|MAX_FILE"', { encoding: 'utf8' });
      console.log('🔧 Variáveis de upload configuradas:');
      console.log(envVars);
    } catch (error) {
      console.log('⚠️ Variáveis de ambiente não encontradas:');
      console.log(error.message);
    }

    // 8. VERIFICAR PROCESSO NODE
    console.log('\n8. ⚙️ VERIFICANDO PROCESSO NODE:');
    console.log('-'.repeat(40));
    
    try {
      const nodeProcess = execSync('docker exec maintenance-app ps aux | grep node', { encoding: 'utf8' });
      console.log('🔄 Processo Node.js:');
      console.log(nodeProcess);
    } catch (error) {
      console.log('❌ Erro ao verificar processo:');
      console.log(error.message);
    }

    console.log('\n' + '='.repeat(60));
    console.log('🎯 DIAGNÓSTICO CONCLUÍDO');
    console.log('='.repeat(60));

  } catch (error) {
    console.error('❌ Erro geral no diagnóstico:', error.message);
  }
}

// Executar diagnóstico
diagnosticZimaOS();