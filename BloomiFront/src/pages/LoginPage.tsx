import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import BrandLogo from '../components/common/BrandLogo';

export default function LoginPage({ register = false }: { register?: boolean }) {
  const { login, signup } = useAuth();
  const navigate = useNavigate();
  const [user, setUser] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { setError(''); setPassword(''); setConfirmation(''); setShow(false); }, [register]);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError('');
    if (!user.trim()) { setError('Escribe tu nombre de usuario.'); return; }
    if (register && password !== confirmation) { setError('Las contraseñas no coinciden. Revísalas para continuar.'); document.getElementById('password-confirmation')?.focus(); return; }
    setLoading(true);
    try {
      const session = await (register ? signup(user, password) : login(user, password));
      navigate(session.role === 'ADMIN' ? '/admin' : '/', { replace: true });
    } catch (x: any) { setError(x?.message ?? 'No fue posible continuar. Inténtalo de nuevo.'); }
    finally { setLoading(false); }
  }
  return <div className="login">
    <section className="login-story"><div className="story-content"><span className="story-tag"><Sparkles/> Florece a tu manera</span><h1>Tu estilo,<br/>tu propio universo.</h1><p>Descubre maquillaje, cuidado personal, prendas y detalles con personalidad. Tus próximos favoritos te esperan.</p></div><div className="orb one"/><div className="orb two"/></section>
    <section className="login-form"><form onSubmit={submit} aria-busy={loading}>
      <Link className="login-back" to="/">← Volver a la tienda</Link>
      <Link className="login-logo brand-home" to="/" aria-label="Bloomi Bunny, inicio"><BrandLogo/></Link>
      <div className="welcome"><span>{register ? 'TU CUENTA BLOOMI' : 'BIENVENIDA DE NUEVO'}</span><h2>{register ? 'Crea tu cuenta' : 'Hola, qué gusto verte'}</h2><p>{register ? 'Regístrate para disfrutar de la tienda.' : 'Ingresa con tu usuario y contraseña.'}</p></div>
      <label>Usuario<div className="input"><input name="username" value={user} onChange={e => setUser(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={80} disabled={loading} aria-describedby={error ? 'account-error' : undefined} required/></div></label>
      <label>Contraseña<div className="input"><LockKeyhole aria-hidden="true"/><input name="password" type={show ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} autoComplete={register ? 'new-password' : 'current-password'} minLength={register ? 8 : undefined} maxLength={100} disabled={loading} aria-describedby={register ? 'password-help' : undefined} required/><button type="button" onClick={() => setShow(!show)} disabled={loading} aria-pressed={show} aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}>{show ? <EyeOff/> : <Eye/>}</button></div></label>
      {register && <><small id="password-help">Mínimo 8 caracteres. Puedes pegar una contraseña de tu gestor.</small><label htmlFor="password-confirmation">Confirmar contraseña<div className="input"><LockKeyhole aria-hidden="true"/><input id="password-confirmation" name="password-confirmation" type={show ? 'text' : 'password'} value={confirmation} onChange={e => setConfirmation(e.target.value)} autoComplete="new-password" minLength={8} maxLength={100} disabled={loading} aria-invalid={!!error && password !== confirmation} aria-describedby={error ? 'account-error' : undefined} required/></div></label></>}
      {error && <p id="account-error" className="error" role="alert">{error}</p>}
      <button className="primary login-button" disabled={loading}>{loading ? 'Un momento…' : register ? 'Crear cuenta' : 'Ingresar'}<ArrowRight/></button>
      <p className="account-switch">{register ? '¿Ya tienes cuenta?' : '¿Aún no tienes cuenta?'} <Link to={register ? '/login' : '/registro'}>{register ? 'Inicia sesión' : 'Regístrate'}</Link></p>
    </form></section>
  </div>;
}
