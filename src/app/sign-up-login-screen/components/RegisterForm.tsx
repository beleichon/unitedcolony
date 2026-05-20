'use client';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, UserPlus, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';

interface RegisterData {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  role: 'resident' | 'admin' | 'security';
  password: string;
  confirmPassword: string;
  terms: boolean;
}

const roles = [
  { value: 'resident', label: 'Vecino', desc: 'Residente de la colonia', color: 'text-accent' },
  { value: 'admin', label: 'Administrador', desc: 'Gestiona la comunidad', color: 'text-primary' },
  { value: 'security', label: 'Personal de Seguridad', desc: 'Responde incidentes', color: 'text-danger' },
];

export default function RegisterForm({ onSuccess }: { onSuccess: () => void }) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const { signUp } = useAuth();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterData>({ defaultValues: { role: 'resident' } });

  const password = watch('password');

  const onSubmit = async (data: RegisterData) => {
    setLoading(true);
    try {
      await signUp(data.email, data.password, {
        fullName: data.fullName,
        phone: data.phone,
        address: data.address,
        role: data.role,
        avatarUrl: avatarPreview || '',
      });
      toast.success('¡Cuenta creada!', {
        description: 'Bienvenido a la colonia Otay Constituyentes.',
      });
      router.push('/inicio');
      router.refresh();
      onSuccess();
    } catch (err: any) {
      toast.error('Error al crear cuenta', {
        description: err?.message || 'Intenta de nuevo.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-700 text-foreground">Crear cuenta</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Únete a la comunidad de Otay Constituyentes
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Avatar upload */}
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-muted border border-border flex items-center justify-center overflow-hidden flex-shrink-0">
            {avatarPreview ? (
              <img src={avatarPreview} alt="Vista previa de foto de perfil" className="w-full h-full object-cover" />
            ) : (
              <Upload size={20} className="text-muted-foreground" />
            )}
          </div>
          <div>
            <label className="cursor-pointer text-sm font-600 text-primary hover:underline">
              Subir foto de perfil
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => setAvatarPreview(reader.result as string);
                    reader.readAsDataURL(file);
                  }
                }}
              />
            </label>
            <p className="text-xs text-muted-foreground mt-0.5">JPG, PNG hasta 5MB</p>
          </div>
        </div>

        {/* Full name */}
        <div>
          <label htmlFor="reg-name" className="block text-sm font-600 text-foreground mb-1.5">
            Nombre completo
          </label>
          <input
            id="reg-name"
            type="text"
            className={`w-full px-4 py-3 rounded-xl bg-muted border text-sm text-foreground placeholder:text-muted-foreground outline-none transition-all focus:ring-2 focus:ring-primary/30 focus:border-primary
              ${errors.fullName ? 'border-danger' : 'border-border'}`}
            placeholder="Ej. María González Torres"
            {...register('fullName', { required: 'El nombre es obligatorio', minLength: { value: 3, message: 'Mínimo 3 caracteres' } })}
          />
          {errors.fullName && <p className="text-xs text-danger mt-1">{errors.fullName.message}</p>}
        </div>

        {/* Email */}
        <div>
          <label htmlFor="reg-email" className="block text-sm font-600 text-foreground mb-1.5">
            Correo electrónico
          </label>
          <input
            id="reg-email"
            type="email"
            className={`w-full px-4 py-3 rounded-xl bg-muted border text-sm text-foreground placeholder:text-muted-foreground outline-none transition-all focus:ring-2 focus:ring-primary/30 focus:border-primary
              ${errors.email ? 'border-danger' : 'border-border'}`}
            placeholder="tucorreo@gmail.com"
            {...register('email', {
              required: 'El correo es obligatorio',
              pattern: { value: /^\S+@\S+\.\S+$/, message: 'Correo inválido' },
            })}
          />
          {errors.email && <p className="text-xs text-danger mt-1">{errors.email.message}</p>}
        </div>

        {/* Phone */}
        <div>
          <label htmlFor="reg-phone" className="block text-sm font-600 text-foreground mb-1.5">
            Número de teléfono
          </label>
          <input
            id="reg-phone"
            type="tel"
            className={`w-full px-4 py-3 rounded-xl bg-muted border text-sm text-foreground placeholder:text-muted-foreground outline-none transition-all focus:ring-2 focus:ring-primary/30 focus:border-primary
              ${errors.phone ? 'border-danger' : 'border-border'}`}
            placeholder="664 123 4567"
            {...register('phone', {
              required: 'El teléfono es obligatorio',
              pattern: { value: /^[\d\s\-\+\(\)]{10,15}$/, message: 'Teléfono inválido' },
            })}
          />
          {errors.phone && <p className="text-xs text-danger mt-1">{errors.phone.message}</p>}
        </div>

        {/* Address */}
        <div>
          <label htmlFor="reg-address" className="block text-sm font-600 text-foreground mb-1.5">
            Dirección en la colonia
          </label>
          <p className="text-xs text-muted-foreground mb-1.5">Calle, número y sector dentro de Otay Constituyentes</p>
          <input
            id="reg-address"
            type="text"
            className={`w-full px-4 py-3 rounded-xl bg-muted border text-sm text-foreground placeholder:text-muted-foreground outline-none transition-all focus:ring-2 focus:ring-primary/30 focus:border-primary
              ${errors.address ? 'border-danger' : 'border-border'}`}
            placeholder="Ej. Calle Constitución 142, Sector Norte"
            {...register('address', { required: 'La dirección es obligatoria' })}
          />
          {errors.address && <p className="text-xs text-danger mt-1">{errors.address.message}</p>}
        </div>

        {/* Role */}
        <div>
          <label className="block text-sm font-600 text-foreground mb-1.5">Rol en la comunidad</label>
          <div className="space-y-2">
            {roles.map((r) => (
              <label
                key={`role-${r.value}`}
                className="flex items-center gap-3 p-3 rounded-xl border border-border hover:bg-muted cursor-pointer transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary/5"
              >
                <input
                  type="radio"
                  value={r.value}
                  className="accent-primary"
                  {...register('role', { required: true })}
                />
                <div>
                  <span className={`text-sm font-600 ${r.color}`}>{r.label}</span>
                  <p className="text-xs text-muted-foreground">{r.desc}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Password */}
        <div>
          <label htmlFor="reg-password" className="block text-sm font-600 text-foreground mb-1.5">
            Contraseña
          </label>
          <div className="relative">
            <input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              className={`w-full px-4 py-3 pr-11 rounded-xl bg-muted border text-sm text-foreground placeholder:text-muted-foreground outline-none transition-all focus:ring-2 focus:ring-primary/30 focus:border-primary
                ${errors.password ? 'border-danger' : 'border-border'}`}
              placeholder="Mínimo 8 caracteres"
              {...register('password', {
                required: 'La contraseña es obligatoria',
                minLength: { value: 8, message: 'Mínimo 8 caracteres' },
              })}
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

        {/* Confirm password */}
        <div>
          <label htmlFor="reg-confirm" className="block text-sm font-600 text-foreground mb-1.5">
            Confirmar contraseña
          </label>
          <div className="relative">
            <input
              id="reg-confirm"
              type={showConfirm ? 'text' : 'password'}
              className={`w-full px-4 py-3 pr-11 rounded-xl bg-muted border text-sm text-foreground placeholder:text-muted-foreground outline-none transition-all focus:ring-2 focus:ring-primary/30 focus:border-primary
                ${errors.confirmPassword ? 'border-danger' : 'border-border'}`}
              placeholder="Repite tu contraseña"
              {...register('confirmPassword', {
                required: 'Confirma tu contraseña',
                validate: (val) => val === password || 'Las contraseñas no coinciden',
              })}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((p) => !p)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="text-xs text-danger mt-1">{errors.confirmPassword.message}</p>
          )}
        </div>

        {/* Terms */}
        <label className="flex items-start gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            className="w-4 h-4 mt-0.5 rounded border-border accent-primary flex-shrink-0"
            {...register('terms', { required: 'Debes aceptar los términos' })}
          />
          <span className="text-xs text-secondary-foreground leading-relaxed">
            Acepto los{' '}
            <span className="text-primary hover:underline cursor-pointer font-500">términos de servicio</span>
            {' '}y la{' '}
            <span className="text-primary hover:underline cursor-pointer font-500">política de privacidad</span>
            {' '}de UnitedColony
          </span>
        </label>
        {errors.terms && <p className="text-xs text-danger -mt-2">{errors.terms.message}</p>}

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
              <UserPlus size={18} />
              Crear cuenta
            </>
          )}
        </button>
      </form>
    </div>
  );
}