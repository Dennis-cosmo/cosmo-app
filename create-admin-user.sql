-- Script para crear/actualizar un usuario admin para testing
-- Ejecutar en la base de datos cosmo_dev

-- Opción 1: Actualizar usuario existente como admin
-- Reemplaza 'dennisarango8@gmail.com' con el email que quieras hacer admin
UPDATE users 
SET is_admin = true 
WHERE email = 'dennisarango8@gmail.com';

-- Opción 2: Si quieres verificar qué usuarios existen
-- SELECT id, email, first_name, last_name, is_admin 
-- FROM users 
-- ORDER BY created_at DESC;

-- Opción 3: Si quieres crear un usuario admin desde cero (opcional)
-- INSERT INTO users (
--   id, email, password_hash, first_name, last_name, 
--   is_admin, status, organization_id, registration_type,
--   email_verified, onboarding_completed, is_active
-- ) VALUES (
--   gen_random_uuid(), 
--   'admin@simplycosmo.com',
--   '$2b$12$kWz8hk9t1wYYaPZAYntEXefbWoWRHVmhQrnaljpW4/LLCKqrlYInK', -- password: "password123"
--   'Admin',
--   'User',
--   true, -- is_admin
--   'active',
--   (SELECT id FROM organizations LIMIT 1), -- usar primera organización
--   'company',
--   true, -- email_verified
--   true, -- onboarding_completed  
--   true  -- is_active
-- ) ON CONFLICT (email) DO UPDATE SET is_admin = true;

-- Verificar resultado
SELECT id, email, first_name, last_name, is_admin 
FROM users 
WHERE is_admin = true;