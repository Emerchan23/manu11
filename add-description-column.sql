-- Script para adicionar coluna 'description' na tabela 'equipment'
-- Data: $(date)
-- Objetivo: Corrigir erro na API de equipamentos onde a coluna 'description' não existe

USE hospital_maintenance;

-- Verificar se a coluna 'description' já existe
SELECT COUNT(*) as column_exists 
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = 'hospital_maintenance' 
  AND TABLE_NAME = 'equipment' 
  AND COLUMN_NAME = 'description';

-- Adicionar a coluna 'description' se ela não existir
ALTER TABLE equipment 
ADD COLUMN IF NOT EXISTS description TEXT 
COMMENT 'Descrição detalhada do equipamento';

-- Verificar se a coluna foi adicionada com sucesso
DESCRIBE equipment;

-- Mostrar algumas informações sobre a tabela após a alteração
SELECT COUNT(*) as total_equipment FROM equipment;

SHOW CREATE TABLE equipment;