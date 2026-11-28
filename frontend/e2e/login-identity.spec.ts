import { test, expect } from '@playwright/test';
import { openLoginForm } from './support/session';

// Presentación de /login: identidad del producto y adaptación al ancho. El comportamiento lo cubre login.spec.ts.
for (const width of [320, 375, 1280]) {
  test(`identidad del login · ${width}px: marca, textos de acceso y sin desbordamientos`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await openLoginForm(page);

    await expect(page.getByRole('heading', { level: 1, name: 'MedSupply AI', exact: true })).toBeVisible();
    await expect(page.getByText('Gestión inteligente de insumos médicos', { exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Bienvenido', exact: true })).toBeVisible();
    await expect(page.getByText('Ingresa tus credenciales para acceder a la plataforma', { exact: true })).toBeVisible();
    await expect(page.getByRole('img', { name: 'medicine-box' }), 'el icono es decorativo').toHaveCount(0);
    await expect(page.locator('.anticon-medicine-box')).toBeVisible();

    const overflow = await page.evaluate(() => {
      const outside = [...document.querySelectorAll('h1, h2, .anticon-medicine-box, .ant-card, input, button')]
        .map((el) => ({ el: el.tagName, box: el.getBoundingClientRect() }))
        .filter(({ box }) => box.left < 0 || box.right > document.documentElement.clientWidth)
        .map(({ el }) => el);
      // Cualquier contenedor con scroll horizontal, incluido el de la propia pantalla.
      const scrolling = [...document.querySelectorAll('html, #root > *')].filter((el) => el.scrollWidth > el.clientWidth).length;
      return { outside, scrolling };
    });
    expect(overflow).toEqual({ outside: [], scrolling: 0 });
  });
}
