const http = require('http');

console.log('🔥 Testando API com cache busting...');

// Adiciona um timestamp para evitar cache
const timestamp = Date.now();
const path = `/api/dashboard/metrics?t=${timestamp}`;

const options = {
  hostname: 'localhost',
  port: 4150,
  path: path,
  method: 'GET',
  headers: {
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    'Pragma': 'no-cache',
    'Expires': '0'
  }
};

const req = http.request(options, (res) => {
  console.log(`Status: ${res.statusCode}`);
  console.log(`Headers:`, res.headers);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    try {
      const jsonData = JSON.parse(data);
      console.log('\n📊 Dados recebidos:');
      console.log('Métricas:', jsonData.metrics);
      
      if (jsonData.charts && jsonData.charts.costAnalysis) {
        console.log('\n💰 Análise de Custos:');
        jsonData.charts.costAnalysis.forEach((item, index) => {
          console.log(`${index + 1}. ${item.sector_name}: R$ ${item.total_estimated_cost}`);
        });
      } else {
        console.log('\n❌ Análise de Custos não encontrada ou vazia');
      }
    } catch (error) {
      console.error('Erro ao parsear JSON:', error);
      console.log('Dados brutos:', data);
    }
  });
});

req.on('error', (error) => {
  console.error('Erro na requisição:', error);
});

req.end();