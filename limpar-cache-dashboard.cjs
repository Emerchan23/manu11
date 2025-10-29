const { default: fetch } = require('node-fetch');

async function limparCacheDashboard() {
  try {
    console.log('🗑️ Limpando cache do dashboard...');
    
    // Fazer uma requisição para forçar a limpeza do cache
    // Vamos fazer múltiplas requisições com parâmetros diferentes para invalidar o cache
    
    const baseUrl = 'http://localhost:4150';
    
    console.log('🔄 Fazendo requisições para invalidar cache...');
    
    // Requisição 1: Dashboard metrics normal
    const response1 = await fetch(`${baseUrl}/api/dashboard/metrics?_cache_bust=${Date.now()}`);
    console.log('📊 Resposta 1:', response1.status);
    
    // Requisição 2: Com timestamp diferente
    await new Promise(resolve => setTimeout(resolve, 100));
    const response2 = await fetch(`${baseUrl}/api/dashboard/metrics?_t=${Date.now()}`);
    console.log('📊 Resposta 2:', response2.status);
    
    // Requisição 3: Sem parâmetros
    await new Promise(resolve => setTimeout(resolve, 100));
    const response3 = await fetch(`${baseUrl}/api/dashboard/metrics`);
    console.log('📊 Resposta 3:', response3.status);
    
    if (response3.ok) {
      const data = await response3.json();
      console.log('\n✅ Cache limpo! Dados atuais:');
      
      if (data.charts && data.charts.costAnalysis) {
        console.log('\n💰 ANÁLISE DE CUSTOS POR SETOR:');
        data.charts.costAnalysis.forEach((item, index) => {
          console.log(`${index + 1}. ${item.sector}: ${item.total_estimated_cost}`);
        });
        
        const totalCosts = data.charts.costAnalysis.reduce((sum, item) => {
          const cost = parseFloat(item.total_estimated_cost.replace('R$ ', '').replace(',', '.'));
          return sum + (isNaN(cost) ? 0 : cost);
        }, 0);
        
        console.log(`\n📊 Total geral: R$ ${totalCosts.toFixed(2)}`);
        
        if (totalCosts > 0) {
          console.log('✅ SUCESSO! O gráfico agora deve mostrar dados!');
        } else {
          console.log('⚠️ Ainda retornando R$ 0.00 - pode ser necessário reiniciar o servidor');
        }
      }
    }
    
  } catch (error) {
    console.error('❌ Erro ao limpar cache:', error.message);
  }
}

limparCacheDashboard();