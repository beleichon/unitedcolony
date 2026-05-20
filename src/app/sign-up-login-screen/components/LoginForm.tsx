'use client';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, LogIn, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

interface LoginData {
  email: string;
  password: string;
  remember: boolean;
}

const demoCredentials = [
  { role: 'Administrador', email: 'alexis@unitedcolony.mx', password: 'Admin2026!' },
  { role: 'Administrador', email: 'isabella@unitedcolony.mx', password: 'Admin2026!' },
  { role: 'Vecino', email: 'carlos.mendoza@gmail.com', password: 'Vecino2026!' },
  { role: 'Seguridad', email: 'seguridad@unitedcolony.mx', password: 'Segur2026!' },
];

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { signIn } = useAuth();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginData>({ defaultValues: { remember: false } });

  const onSubmit = async (data: LoginData) => {
    setLoading(true);
    try {
      await signIn(data.email, data.password);
      toast.success('¡Bienvenido a UnitedColony!', { description: 'Sesión iniciada correctamente.' });
      router.push('/inicio');
      router.refresh();
    } catch (err: any) {
      toast.error('Credenciales incorrectas', {
        description: err?.message || 'Verifica tu correo y contraseña.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUseCreds = (cred: (typeof demoCredentials)[0]) => {
    setValue('email', cred.email);
    setValue('password', cred.password);
    toast.info('Credenciales cargadas', { description: `Cuenta: ${cred.role}` });
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-700 text-foreground">Bienvenido de vuelta</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Ingresa a tu cuenta de la colonia Otay Constituyentes
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Email */}
        <div>
          <label htmlFor="login-email" className="block text-sm font-600 text-foreground mb-1.5">
            Correo electrónico
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            className={`w-full px-4 py-3 rounded-xl bg-muted border text-sm text-foreground placeholder:text-muted-foreground outline-none transition-all
              focus:ring-2 focus:ring-primary/30 focus:border-primary
              ${errors.email ? 'border-danger focus:ring-danger/30 focus:border-danger' : 'border-border'}`}
            placeholder="tucorreo@ejemplo.com"
            {...register('email', {
              required: 'El correo es obligatorio',
              pattern: { value: /^\S+@\S+\.\S+$/, message: 'Correo inválido' },
            })}
          />
          {errors.email && <p className="text-xs text-danger mt-1">{errors.email.message}</p>}
        </div>

        {/* Password */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="login-password" className="block text-sm font-600 text-foreground">
              Contraseña
            </label>
            <button type="button" className="text-xs text-primary hover:underline font-500">
              ¿Olvidaste tu contraseña?
            </button>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              className={`w-full px-4 py-3 pr-11 rounded-xl bg-muted border text-sm text-foreground placeholder:text-muted-foreground outline-none transition-all
                focus:ring-2 focus:ring-primary/30 focus:border-primary
                ${errors.password ? 'border-danger focus:ring-danger/30 focus:border-danger' : 'border-border'}`}
              placeholder="Tu contraseña"
              {...register('password', { required: 'La contraseña es obligatoria' })}
            />
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && <p className="text-xs text-danger mt-1">{errors.password.message}</p>}
        </div>

        {/* Remember me */}
        <label className="flex items-center gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            className="w-4 h-4 rounded border-border accent-primary"
            {...register('remember')}
          />
          <span className="text-sm text-secondary-foreground">Mantener sesión iniciada</span>
        </label>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground py-3 rounded-xl text-sm font-600 transition-all duration-150 hover:opacity-90 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
          style={{ minHeight: 48 }}
        >
          {loading ? (
            <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.37 0 0 5.37 0 12h4z" />
            </svg>
          ) : (
            <>
              <LogIn size={18} />
              Iniciar sesión
            </>
          )}
        </button>
      </form>

      {/* Demo credentials */}
      <div className="border border-border rounded-2xl overflow-hidden">
        <div className="bg-muted px-4 py-2.5 flex items-center gap-2">
          <CheckCircle2 size={14} className="text-accent" />
          <p className="text-xs font-600 text-foreground">Cuentas de demostración</p>
        </div>
        <div className="divide-y divide-border">
          {demoCredentials.map((cred, i) => (
            <div
              key={`demo-cred-${i}`}
              className="flex items-center justify-between px-4 py-2.5 hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`text-[10px] font-600 px-2 py-0.5 rounded-full ${
                    cred.role === 'Administrador'
                      ? 'bg-primary/10 text-primary'
                      : cred.role === 'Seguridad' ?'bg-danger/10 text-danger' :'bg-accent/10 text-accent'
                  }`}
                >
                  {cred.role}
                </span>
                <span className="text-xs text-muted-foreground truncate max-w-[140px]">
                  {cred.email}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleUseCreds(cred)}
                className="text-xs text-primary font-600 hover:underline px-2 py-1 rounded-lg hover:bg-primary/10 transition-colors"
              >
                Usar
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}