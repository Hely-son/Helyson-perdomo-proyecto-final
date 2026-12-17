import { useState } from 'react';
import { Alert, Button, Card, Form, Input, Typography, theme } from 'antd';
import { MedicineBoxOutlined } from '@ant-design/icons';
import { useLoaderData, useNavigate } from 'react-router';
import { ApiError, apiRequest } from '../api/client';
import { validateLoginInput } from '../auth/login-validation';
import { sessionStore } from '../auth/session-store';
import type { LoginLoaderData } from '../routes/loaders';

interface LoginFormValues {
  email?: string;
  password?: string;
}

interface LoginResponse {
  token: string;
  expiresAt: string;
  operator: { name: string };
}

/** Azul petróleo del icono de marca; el mismo de la cabecera del simulador de chat. */
const BRAND_COLOR = '#075e54';

/** Mensaje por `code` (spec 05 §16.3, §16.5); nunca se muestra el `message` del servidor. */
function loginErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === 'INVALID_CREDENTIALS') return 'Email o contraseña incorrectos.';
    if (error.code === 'VALIDATION_ERROR' || error.code === 'MALFORMED_REQUEST') {
      return 'Revisa el email y la contraseña ingresados.';
    }
  }
  return 'No se pudo iniciar sesión. Inténtalo de nuevo más tarde.';
}

export default function LoginPage() {
  const { sessionExpired } = useLoaderData<LoginLoaderData>();
  const navigate = useNavigate();
  const { token } = theme.useToken();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateField = (field: 'email' | 'password') => (_: unknown, value: string | undefined) => {
    const input = { email: '', password: '' };
    input[field] = value ?? '';
    const message = validateLoginInput(input)[field];
    return message === undefined ? Promise.resolve() : Promise.reject(new Error(message));
  };

  const handleFinish = async ({ email = '', password = '' }: LoginFormValues) => {
    setSubmitting(true);
    setError(null);
    try {
      const response = await apiRequest<LoginResponse>('/auth/login', {
        method: 'POST',
        body: { email: email.trim(), password },
      });
      sessionStore.setSession({
        token: response.token,
        expiresAt: response.expiresAt,
        operatorName: response.operator.name,
      });
      void navigate('/dashboard', { replace: true });
    } catch (cause) {
      setError(loginErrorMessage(cause));
      setSubmitting(false);
    }
  };

  return (
    // `fixed` + `inset: 0`: el fondo cubre la ventana sin que el margen por defecto de `body` deje un marco ni scroll.
    <div
      style={{ position: 'fixed', inset: 0, overflow: 'auto', display: 'grid', placeItems: 'center', padding: 24, background: token.colorBgLayout }}
    >
      <main style={{ width: '100%', maxWidth: 400 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 24 }}>
          <span
            aria-hidden="true"
            style={{ display: 'grid', placeItems: 'center', flexShrink: 0, width: 52, height: 52, borderRadius: 12, background: BRAND_COLOR, color: '#fff', fontSize: 28 }}
          >
            <MedicineBoxOutlined />
          </span>
          <div style={{ minWidth: 0 }}>
            <Typography.Title level={1} style={{ margin: 0, fontSize: 28, lineHeight: 1.2 }}>
              MedSupply AI
            </Typography.Title>
            <Typography.Text style={{ color: token.colorTextSecondary }}>Gestión inteligente de insumos médicos</Typography.Text>
          </div>
        </div>
        <Card>
          <Typography.Title level={2} style={{ margin: 0, fontSize: 20 }}>
            Bienvenido
          </Typography.Title>
          <Typography.Paragraph style={{ color: token.colorTextSecondary, margin: '4px 0 24px' }}>
            Ingresa tus credenciales para acceder a la plataforma
          </Typography.Paragraph>
          {sessionExpired && (
            <Alert type="warning" showIcon message="Tu sesión expiró. Inicia sesión de nuevo." style={{ marginBottom: 16 }} />
          )}
          {error !== null && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />}
          <Form<LoginFormValues> layout="vertical" disabled={submitting} onFinish={handleFinish} noValidate>
            <Form.Item label="Email" name="email" rules={[{ validator: validateField('email') }]}>
              <Input type="email" autoComplete="username" />
            </Form.Item>
            <Form.Item label="Contraseña" name="password" rules={[{ validator: validateField('password') }]}>
              <Input.Password autoComplete="current-password" />
            </Form.Item>
            <Button type="primary" htmlType="submit" block loading={submitting}>
              Iniciar sesión
            </Button>
          </Form>
        </Card>
      </main>
    </div>
  );
}
