/**
 * Configuração de Notificações
 * 
 * Para OCULTAR o sino de notificações:
 * - Altere NOTIFICATIONS_ENABLED para false
 * 
 * Para MOSTRAR o sino de notificações:
 * - Altere NOTIFICATIONS_ENABLED para true
 * 
 * Essa configuração controla se o sino de notificações aparece no header.
 * Útil para ocultar durante desenvolvimento ou quando a funcionalidade
 * ainda não está implementada.
 */

// 🔔 CONTROLE DO SINO DE NOTIFICAÇÕES
// Altere para 'true' quando quiser mostrar o sino
// Altere para 'false' quando quiser ocultar o sino
export const NOTIFICATIONS_ENABLED = false;

/**
 * Função helper para verificar se as notificações estão habilitadas
 */
export const isNotificationsEnabled = (): boolean => {
  return NOTIFICATIONS_ENABLED;
};