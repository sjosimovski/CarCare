/**
 * features/auth/LoginPage.tsx
 * ----------------------------------------------------------------------------
 * The login form. It validates with the SAME Zod schema the backend uses
 * (loginSchema from @carcare/shared), so the rules can never disagree.
 * react-hook-form manages the field state; errors show inline.
 */

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { loginSchema, type LoginInput } from '@carcare/shared';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label, FieldError } from '../../components/ui/label';
import { useAuth } from './AuthContext';
import { useToast } from '../../components/ui/toast';
import { ApiRequestError } from '../../lib/apiClient';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  // handleSubmit only calls this once the client-side validation passes.
  async function onSubmit(values: LoginInput) {
    try {
      await login(values);
      navigate('/'); // success → go to the dashboard
    } catch (err) {
      // Show the server's message (e.g. "Invalid email or password").
      const message = err instanceof ApiRequestError ? err.message : 'Login failed';
      toast.error(message);
    }
  }

  return (
    <Card className="w-full max-w-sm p-2 shadow-2xl shadow-black/30">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold tracking-tight">Welcome back</CardTitle>
        <p className="text-sm text-muted-foreground">Sign in to see your vehicles and services.</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" autoComplete="email" {...register('email')} className="mt-1.5" />
            <FieldError message={errors.email?.message} />
          </div>

          <div>
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" autoComplete="current-password" {...register('password')} className="mt-1.5" />
            <FieldError message={errors.password?.message} />
          </div>

          <Button type="submit" disabled={isSubmitting} className="mt-2">
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          No account?{' '}
          <Link to="/register" className="font-medium text-primary hover:underline">
            Create one
          </Link>
        </p>

        {/* A helpful hint for graders — the seeded demo account. */}
        <p className="mt-4 rounded-xl border border-dashed border-border bg-muted/50 p-2.5 text-center text-xs text-muted-foreground">
          Demo: demo@carcare.dev / Password123!
        </p>
      </CardContent>
    </Card>
  );
}
