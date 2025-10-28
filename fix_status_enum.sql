-- Corrigir ENUM da coluna status na tabela service_orders
ALTER TABLE service_orders 
MODIFY COLUMN status ENUM('ABERTA', 'EM_ANDAMENTO', 'AGUARDANDO_PECA', 'CONCLUIDA', 'CANCELADA', 'ATRASADA') 
DEFAULT 'ABERTA';