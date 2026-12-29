import { AlertCircle, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Field from '@/components/common/Field';
import FormDialog from '@/components/common/FormDialog';

export default function AuthDialog({
  open, onClose, mode, onModeChange, error, loading, onSubmit,
  name, setName, email, setEmail, password, setPassword,
}) {
  const isLogin = mode === 'login';

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      className="sm:max-w-md"
      title={isLogin ? 'Sign In to FinFlow' : 'Create Account'}
      description={isLogin ? 'Access your personal cloud dashboard' : 'Join FinFlow to manage your finances safely'}
    >
      <Tabs value={mode} onValueChange={onModeChange}>
        <TabsList className="w-full">
          <TabsTrigger value="login">Sign In</TabsTrigger>
          <TabsTrigger value="register">Register</TabsTrigger>
        </TabsList>
      </Tabs>

      {error && (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={onSubmit} autoComplete="off" className="space-y-4">
        {!isLogin && (
          <Field label="Full Name" htmlFor="auth-name">
            <Input id="auth-name" placeholder="Enter your full name" autoComplete="off" required value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
        )}
        <Field label="Email Address" htmlFor="auth-email">
          <Input id="auth-email" type="email" placeholder="name@example.com" autoComplete="off" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Password" htmlFor="auth-password">
          <Input id="auth-password" type="password" placeholder="••••••••" autoComplete="new-password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="animate-spin" />}
          {loading ? 'Processing...' : isLogin ? 'Sign In to Account' : 'Create My Account'}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        {isLogin ? "Don't have an account? " : 'Already have an account? '}
        <Button type="button" variant="link" className="h-auto p-0" onClick={() => onModeChange(isLogin ? 'register' : 'login')}>
          {isLogin ? 'Register here' : 'Sign in here'}
        </Button>
      </p>
    </FormDialog>
  );
}
