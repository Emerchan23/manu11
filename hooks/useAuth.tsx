'use client';

import { useState, useEffect, createContext, useContext } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: number;
  username: string;
  nick: string;
  name: string;
  email: string;
  role: string;
  isAdmin: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (userData: User) => void;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Função para ler cookies no cliente
function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) {
    return parts.pop()?.split(';').shift() || null;
  }
  return null;
}

// Função para definir cookie no cliente
function setCookie(name: string, value: string, days: number = 7): void {
  if (typeof document === 'undefined') return;
  
  const expires = new Date();
  expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
  
  // ⚠️ CORREÇÃO CRÍTICA: Configuração de cookie mais compatível com navegadores externos
  // Usar configuração mais simples para evitar problemas de compatibilidade
  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  
  // Para localhost, usar configuração mais simples
  if (isLocalhost) {
    document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Lax`;
  } else {
    // Para produção, usar configuração mais segura
    const isSecure = window.location.protocol === 'https:';
    document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Lax${isSecure ? ';Secure' : ''}`;
  }
}

// Função para remover cookie no cliente
function removeCookie(name: string): void {
  if (typeof document === 'undefined') return;
  
  // ⚠️ CORREÇÃO CRÍTICA: Configuração de remoção mais compatível com navegadores externos
  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  
  // Para localhost, usar configuração mais simples
  if (isLocalhost) {
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;SameSite=Lax`;
  } else {
    // Para produção, usar configuração mais segura
    const isSecure = window.location.protocol === 'https:';
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;SameSite=Lax${isSecure ? ';Secure' : ''}`;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const loadUser = async () => {
      try {
        console.log('🔍 useAuth - Verificando autenticação...');
        
        const userCookie = getCookie('user');
        const userLocalStorage = localStorage.getItem('user');
        
        console.log('🔍 useAuth - Dados encontrados:', {
          cookie: !!userCookie,
          localStorage: !!userLocalStorage
        });
        
        let userData = null;
        
        // Priorizar localStorage como fonte principal (mais confiável)
        if (userLocalStorage) {
          try {
            userData = JSON.parse(userLocalStorage);
            console.log('✅ useAuth - Usuário carregado do LOCALSTORAGE:', userData);
            
            // Sincronizar com cookie apenas se não existir ou for diferente
            if (!userCookie || userCookie !== userLocalStorage) {
              setCookie('user', JSON.stringify(userData));
              console.log('🔄 useAuth - Cookie sincronizado com localStorage');
            }
          } catch (error) {
            console.error('❌ useAuth - Erro ao parsear localStorage:', error);
            localStorage.removeItem('user');
            // Tentar recuperar do cookie como fallback
            if (userCookie) {
              try {
                userData = JSON.parse(userCookie);
                localStorage.setItem('user', JSON.stringify(userData));
                console.log('🔄 useAuth - Recuperado do cookie para localStorage');
              } catch (cookieError) {
                console.error('❌ useAuth - Cookie também inválido:', cookieError);
                removeCookie('user');
              }
            }
          }
        } 
        // Se não há localStorage, tentar cookie como fallback
        else if (userCookie) {
          try {
            userData = JSON.parse(userCookie);
            console.log('✅ useAuth - Usuário carregado do COOKIE:', userData);
            
            // Sincronizar com localStorage
            localStorage.setItem('user', JSON.stringify(userData));
            console.log('🔄 useAuth - LocalStorage sincronizado com cookie');
          } catch (error) {
            console.error('❌ useAuth - Erro ao parsear cookie:', error);
            removeCookie('user');
          }
        }
        
        if (userData) {
          setUser(userData);
          console.log('🎯 useAuth - Usuário autenticado:', {
            name: userData.name,
            role: userData.role,
            isAdmin: userData.isAdmin
          });
        } else {
          console.log('❌ useAuth - Nenhum usuário autenticado encontrado');
          
          // ⚠️ CORREÇÃO CRÍTICA: Evitar redirects automáticos que causam loops
          // Apenas definir o estado como não autenticado
          // O componente individual decidirá se deve redirecionar
          console.log('❌ useAuth - Nenhum usuário autenticado encontrado (sem redirect automático)');
        }
        
      } catch (error) {
        console.error('❌ useAuth - Erro geral ao carregar dados do usuário:', error);
        // Em caso de erro geral, tentar manter pelo menos um dos storages
        const userLocalStorage = localStorage.getItem('user');
        if (userLocalStorage) {
          try {
            const userData = JSON.parse(userLocalStorage);
            setUser(userData);
            console.log('🔄 useAuth - Recuperado do localStorage após erro geral');
          } catch (parseError) {
            console.error('❌ useAuth - Falha total na recuperação:', parseError);
            localStorage.removeItem('user');
            removeCookie('user');
            
            // ⚠️ CORREÇÃO CRÍTICA: Não fazer redirect automático
            console.log('❌ useAuth - Falha total na recuperação (sem redirect automático)');
          }
        } else {
          localStorage.removeItem('user');
          removeCookie('user');
          
          // ⚠️ CORREÇÃO CRÍTICA: Não fazer redirect automático
          console.log('❌ useAuth - Limpeza completa realizada (sem redirect automático)');
        }
      } finally {
        setLoading(false);
        console.log('✅ useAuth - Verificação de autenticação concluída');
      }
    };

    loadUser();
  }, [router]);

  const login = (userData: User) => {
    console.log('🔐 Login - Salvando dados do usuário:', userData);
    
    try {
      // Salvar no localStorage primeiro
      localStorage.setItem('user', JSON.stringify(userData));
      console.log('✅ Login - Dados salvos no localStorage');
      
      // Depois salvar no cookie com configuração mais robusta
      const cookieValue = JSON.stringify(userData);
      const maxAge = 60 * 60 * 24 * 7; // 7 dias
      
      // ⚠️ CORREÇÃO CRÍTICA: Configuração de cookie compatível com todos os navegadores
      const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
      const isSecure = window.location.protocol === 'https:' && !isLocalhost;
      
      document.cookie = `user=${cookieValue}; path=/; max-age=${maxAge}; SameSite=Lax${isSecure ? '; Secure' : ''}`;
      console.log('✅ Login - Cookie definido com configuração robusta');
      
      // Por último, definir o estado do usuário (para garantir sincronização)
      setUser(userData);
      console.log('✅ Login - Estado atualizado');
      
    } catch (error) {
        console.error('❌ Login - Erro ao salvar dados:', error);
        // Mesmo com erro de storage, manter o usuário logado na sessão atual
        setUser(userData);
      }
  };

  const logout = () => {
    console.log('🚪 useAuth - Fazendo logout');
    
    // Primeiro limpar o estado
    setUser(null);
    
    // Depois limpar os storages
    try {
      localStorage.removeItem('user');
      console.log('✅ useAuth - LocalStorage limpo');
      
      removeCookie('user');
      console.log('✅ useAuth - Cookie removido');
      
      console.log('✅ useAuth - Logout realizado com sucesso');
      
      // Redirecionar para login
      router.push('/login');
      
    } catch (error) {
      console.error('❌ useAuth - Erro ao limpar dados do logout:', error);
      // Mesmo com erro, o estado já foi limpo e redirecionamos
      router.push('/login');
    }
  };

  // Debug logs
  useEffect(() => {
    console.log('🔍 useAuth - Estado atual:', {
      user: user ? { name: user.name, role: user.role, isAdmin: user.isAdmin } : null,
      isAuthenticated: !!user,
      isAdmin: user?.isAdmin || false,
      loading
    });
  }, [user, loading]);

  return (
    <AuthContext.Provider 
      value={{
        user,
        isAuthenticated: !!user,
        isAdmin: user?.isAdmin || false,
        login,
        logout,
        loading
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
}