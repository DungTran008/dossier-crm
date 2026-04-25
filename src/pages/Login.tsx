import { useState } from 'react';
import { useAuthContext } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuthContext();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { error: signInError } = await signIn(email, password);
      // Supabase signIn might return an error object inside
      if (signInError) throw signInError;
      
      // If success, navigate to dashboard
      navigate('/dashboard', { replace: true });
    } catch (err: any) {
      setError(err.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại tài khoản.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full items-center justify-center bg-surface-container-lowest">
      <div className="w-full max-w-md p-8 bg-surface rounded-2xl shadow-[0_8px_32px_rgba(27,28,24,0.06)] border border-outline-variant/10">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-4xl">lock</span>
          </div>
          <h2 className="text-3xl font-headline text-on-surface tracking-tight">Đăng Nhập</h2>
          <p className="font-body text-on-surface-variant mt-2">Dossier CRM System</p>
        </div>
        
        {error && (
          <div className="p-4 mb-6 text-sm text-error bg-error-container/40 border border-error/20 rounded-xl flex items-center gap-2">
            <span className="material-symbols-outlined text-lg">error</span>
            {error}
          </div>
        )}
        
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-label mb-1.5 text-on-surface-variant">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full p-3.5 rounded-xl border border-outline-variant/50 bg-surface-container-lowest text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all font-body"
              placeholder="admin@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-label mb-1.5 text-on-surface-variant">Mật khẩu</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full p-3.5 rounded-xl border border-outline-variant/50 bg-surface-container-lowest text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all font-body"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 mt-2 bg-primary text-on-primary rounded-xl font-label tracking-wide hover:bg-primary/90 hover:shadow-md transition-all disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <span className="material-symbols-outlined animate-spin text-sm">progress_activity</span>
                Đang xử lý...
              </>
            ) : (
              'VÀO HỆ THỐNG'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
