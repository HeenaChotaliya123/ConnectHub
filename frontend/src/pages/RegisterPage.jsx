import { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate     = useNavigate();
  const fileRef      = useRef();

  const [form, setForm]         = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [avatarFile, setAvatar] = useState(null);
  const [preview, setPreview]   = useState('');
  const [loading, setLoading]   = useState(false);
  const [errors, setErrors]     = useState({});

  const validate = () => {
    const e = {};
    if (!form.username.trim())              e.username = 'Username is required';
    else if (form.username.length < 3)      e.username = 'Minimum 3 characters';
    if (!form.email.trim())                 e.email    = 'Email is required';
    if (form.password.length < 6)          e.password = 'Minimum 6 characters';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    return e;
  };

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.name]: '' }));
  };

  const handleAvatar = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatar(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('username', form.username.trim());
      fd.append('email', form.email.trim());
      fd.append('password', form.password);
      if (avatarFile) fd.append('profilePic', avatarFile);
      await register(fd);
      toast.success('Welcome to ConnectHub! 🎉');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">🌐</div>
          <h1 className="auth-title">Join ConnectHub</h1>
          <p className="auth-subtitle">Create your account in seconds</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* Avatar picker */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
            <div style={{ position: 'relative', cursor: 'pointer' }} onClick={() => fileRef.current?.click()}>
              {preview
                ? <img src={preview} alt="avatar" className="avatar avatar-xl" style={{ border: '3px solid var(--accent-purple)' }} />
                : <div className="avatar avatar-xl" style={{ border: '3px dashed var(--border-accent)', fontSize: 32 }}>👤</div>}
              <div style={{
                position: 'absolute', bottom: 2, right: 2,
                background: 'var(--gradient)', borderRadius: '50%',
                width: 26, height: 26, display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: 13, color: 'white',
              }}>📷</div>
            </div>
            <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAvatar} />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-username">Username</label>
            <input id="reg-username" name="username" className="input-field" placeholder="cooluser123" value={form.username} onChange={handleChange} autoFocus />
            {errors.username && <p className="form-error">{errors.username}</p>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-email">Email address</label>
            <input id="reg-email" name="email" type="email" className="input-field" placeholder="you@example.com" value={form.email} onChange={handleChange} />
            {errors.email && <p className="form-error">{errors.email}</p>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-password">Password</label>
            <input id="reg-password" name="password" type="password" className="input-field" placeholder="Min. 6 characters" value={form.password} onChange={handleChange} />
            {errors.password && <p className="form-error">{errors.password}</p>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-confirm">Confirm password</label>
            <input id="reg-confirm" name="confirmPassword" type="password" className="input-field" placeholder="Repeat your password" value={form.confirmPassword} onChange={handleChange} />
            {errors.confirmPassword && <p className="form-error">{errors.confirmPassword}</p>}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', marginTop: 8 }}
            disabled={loading}
            id="register-submit-btn"
          >
            {loading ? <><span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Creating account…</> : 'Create account →'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account?{' '}
          <Link to="/login" className="auth-link">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
