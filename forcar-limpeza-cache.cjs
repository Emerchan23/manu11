const { default: fetch } = require('node-fetch');

async function forcarLimpezaCache() {
  try {
    console.log('🗑️ Forçando limpeza completa do cache...');
    
    const baseUrl = 'http://localhost:4150';
    
    // Fazer múltiplas requisições com diferentes parâmetros para invalidar cache
    const requests = [];
    
    for (let i = 0; i < 10; i++) {
      requests.push(
        fetch(`${baseUrl}/api/dashboard/metrics?_cache_bust=${Date.now()}_${i}`)
      );
      
      // Pequeno delay entre requisições
      await new Promise(resolve => setTimeout(resolve, 50));
    }
    
    console.log('🔄 Fazendo 10 requisições para invalidar cache...');
    const responses = await Promise.all(requests);
    
    console.log('📊 Status das respostas:', responses.map(r => r.status));
    
    // Fazer uma última requisição para verificar os dados
    console.log('\n🔍 Verificando dados após limpeza...');
    const finalResponse = await fetch(`${baseUrl}/api/dashboard/metrics`);
    
    if (finalResponse.ok) {
      const data = await finalResponse.json();
      
      console.log('\n💰 ANÁLISE DE CUSTOS POR SETOR (após limpeza):');
      if (data.charts && data.charts.costAnalysis) {
        data.charts.costAnalysis.forEach((item, index) => {
          console.log(`${index + 1}. ${item.sector_name}: ${item.total_estimated_cost} (${item.total_service_orders} ordens)`);
        });
      }
    }
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
  }
}

forcarLimpezaCache();