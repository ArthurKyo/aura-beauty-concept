import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { createApp } from '../src/app.js';
import type { AppConfig } from '../src/config/env.js';

const testConfig: AppConfig = {
  port: 0,
  databasePath: ':memory:',
  authSecret: 'test-secret-key-for-integration-suite',
  ownerName: 'Samya Wanderley',
  ownerEmail: 'samya@aurabeautyconcept.com.br',
  ownerPassword: 'TestPassword@2026',
  nodeEnv: 'test',
};

describe('Aura Beauty Concept API — Integration Suite', () => {
  let server: Server;
  let baseUrl: string;
  let closeDb: () => void;
  let authToken = '';

  before(async () => {
    const instance = createApp(testConfig);
    closeDb = () => instance.db.close();
    server = instance.app.listen(0, '127.0.0.1');
    await new Promise<void>((resolve) => server.once('listening', resolve));
    const addr = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    closeDb();
  });

  it('serves health check and public luxury services catalog', async () => {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = (await healthRes.json()) as { status: string };
    assert.equal(health.status, 'ok');

    const svcRes = await fetch(`${baseUrl}/api/public/services`);
    assert.equal(svcRes.status, 200);
    const svcBody = (await svcRes.json()) as { services: Array<{ name: string; price: number }> };
    assert.ok(svcBody.services.length >= 6);
    assert.equal(svcBody.services[0].name, 'Dia da Noiva Completo');
  });

  it('blocks unauthenticated access to CRM routes with 401', async () => {
    const res = await fetch(`${baseUrl}/api/dashboard`);
    assert.equal(res.status, 401);
    const body = (await res.json()) as { error: string };
    assert.equal(body.error, 'UNAUTHORIZED');
  });

  it('rejects invalid credentials and authenticates owner with valid credentials', async () => {
    const badRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testConfig.ownerEmail, password: 'wrong-password' }),
    });
    assert.equal(badRes.status, 401);

    const okRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testConfig.ownerEmail,
        password: testConfig.ownerPassword,
      }),
    });
    assert.equal(okRes.status, 200);
    const body = (await okRes.json()) as { token: string; user: { name: string } };
    assert.ok(body.token.length > 20);
    assert.equal(body.user.name, 'Samya Wanderley');
    authToken = body.token;
  });

  it('allows public booking from website, reflects it in CRM, and bills it atomically on completion', async () => {
    const invalidRes = await fetch(`${baseUrl}/api/public/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_name: 'A' }),
    });
    assert.equal(invalidRes.status, 400);

    const bookRes = await fetch(`${baseUrl}/api/public/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_name: 'Isabela Farias',
        client_phone: '(83) 99911-2233',
        service_name: 'Maquiagem Social & Editorial',
        category: 'Maquiagem',
        date: '2026-12-10',
        time: '15:30',
        price: 360,
        duration_minutes: 90,
        notes: 'Acabamento glow acetinado para evento noturno',
      }),
    });
    assert.equal(bookRes.status, 201);
    const created = (await bookRes.json()) as { appointment: { id: number; source: string; status: string } };
    assert.equal(created.appointment.source, 'Site');
    assert.equal(created.appointment.status, 'pendente');

    const completeRes = await fetch(`${baseUrl}/api/appointments/${created.appointment.id}/complete`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ payment_method: 'PIX', amount: 360 }),
    });
    assert.equal(completeRes.status, 200);
    const completed = (await completeRes.json()) as {
      appointment: { status: string };
      transactionId: number | null;
    };
    assert.equal(completed.appointment.status, 'concluido');
    assert.ok(completed.transactionId !== null);

    const txRes = await fetch(`${baseUrl}/api/transactions`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    assert.equal(txRes.status, 200);
    const txBody = (await txRes.json()) as { items: Array<{ id: number; amount: number }> };
    assert.ok(txBody.items.some((t) => t.id === completed.transactionId && t.amount === 360));
  });

  it('creates, adjusts, prevents negative stock, and deletes inventory products', async () => {
    const createRes = await fetch(`${baseUrl}/api/inventory`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        name: 'Iluminador Fluid Sheer Glow',
        brand: 'Giorgio Armani',
        category: 'Pele',
        sku: 'GA-FS-02',
        quantity: 2,
        min_quantity: 2,
        unit: 'frascos',
        unit_cost: 340,
      }),
    });
    assert.equal(createRes.status, 201);
    const { item } = (await createRes.json()) as { item: { id: number; quantity: number } };
    assert.equal(item.quantity, 2);

    const adjRes = await fetch(`${baseUrl}/api/inventory/${item.id}/adjust`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ delta: -1 }),
    });
    assert.equal(adjRes.status, 200);
    const adjBody = (await adjRes.json()) as { item: { quantity: number } };
    assert.equal(adjBody.item.quantity, 1);

    const overWithdraw = await fetch(`${baseUrl}/api/inventory/${item.id}/adjust`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ delta: -5 }),
    });
    assert.equal(overWithdraw.status, 422);

    const delRes = await fetch(`${baseUrl}/api/inventory/${item.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    assert.equal(delRes.status, 200);
  });

  it('returns dashboard executive overview and supports updating monthly goal', async () => {
    const goalRes = await fetch(`${baseUrl}/api/settings/monthly-goal`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ goal: 32000 }),
    });
    assert.equal(goalRes.status, 200);

    const dashRes = await fetch(`${baseUrl}/api/dashboard`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    assert.equal(dashRes.status, 200);
    const dash = (await dashRes.json()) as {
      kpis: { monthlyGoal: number; totalClients: number };
      monthlySeries: Array<{ label: string }>;
    };
    assert.equal(dash.kpis.monthlyGoal, 32000);
    assert.ok(dash.kpis.totalClients >= 8);
    assert.equal(dash.monthlySeries.length, 5);
  });

  it('serves SPA fallback HTML on direct navigation to /login and /crm when client bundle exists', async () => {
    const loginRes = await fetch(`${baseUrl}/login`);
    assert.equal(loginRes.status, 200);
    const loginHtml = await loginRes.text();
    assert.ok(loginHtml.includes('<div id="root"></div>'));

    const crmRes = await fetch(`${baseUrl}/crm`);
    assert.equal(crmRes.status, 200);
    const crmHtml = await crmRes.text();
    assert.ok(crmHtml.includes('<div id="root"></div>'));
  });

  it('registers Contrato Noiva pre-contract requests with dedicated source badge', async () => {
    const res = await fetch(`${baseUrl}/api/public/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_name: 'Larissa Mendonça',
        client_phone: '(83) 99801-4455',
        service_name: 'Contrato Maison Privativo',
        category: 'Noivas',
        date: '2027-02-20',
        time: '16:30',
        price: 3610,
        duration_minutes: 240,
        source: 'Contrato Noiva',
        notes: 'Cerimônia Religiosa | 2 acompanhantes extras',
      }),
    });
    assert.equal(res.status, 201);
    const body = (await res.json()) as { appointment: { source: string; price: number } };
    assert.equal(body.appointment.source, 'Contrato Noiva');
    assert.equal(body.appointment.price, 3610);
  });

  it('supports drag-and-drop partial rescheduling of date and time without losing fields', async () => {
    const createRes = await fetch(`${baseUrl}/api/appointments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        client_name: 'Isabela Farias',
        client_phone: '(83) 99771-2233',
        service_name: 'Maquiagem Social & Editorial',
        category: 'Maquiagem',
        date: '2026-12-10',
        time: '10:00',
        price: 360,
        status: 'confirmado',
      }),
    });
    assert.equal(createRes.status, 201);
    const created = (await createRes.json()) as {
      appointment: { id: number; client_name: string; price: number };
    };

    const moveRes = await fetch(`${baseUrl}/api/appointments/${created.appointment.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ date: '2026-12-12', time: '16:00' }),
    });
    assert.equal(moveRes.status, 200);
    const moved = (await moveRes.json()) as {
      appointment: { date: string; time: string; client_name: string; price: number; status: string };
    };
    assert.equal(moved.appointment.date, '2026-12-12');
    assert.equal(moved.appointment.time, '16:00');
    assert.equal(moved.appointment.client_name, 'Isabela Farias');
    assert.equal(moved.appointment.price, 360);
    assert.equal(moved.appointment.status, 'confirmado');
  });

  it('prevents two active clients from occupying the same date and hour slot with HTTP 409', async () => {
    const firstRes = await fetch(`${baseUrl}/api/appointments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        client_name: 'Cliente Horário A',
        client_phone: '(83) 99111-1111',
        service_name: 'Maquiagem Social & Editorial',
        category: 'Maquiagem',
        date: '2027-03-15',
        time: '14:00',
        price: 360,
        status: 'confirmado',
      }),
    });
    assert.equal(firstRes.status, 201);

    // Attempting to create a second client in the same 14:00 hour slot must fail with 409
    const duplicateRes = await fetch(`${baseUrl}/api/appointments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        client_name: 'Cliente Horário B',
        client_phone: '(83) 99222-2222',
        service_name: 'Penteado Escultural & Noivas',
        category: 'Penteados',
        date: '2027-03-15',
        time: '14:30',
        price: 290,
        status: 'confirmado',
      }),
    });
    assert.equal(duplicateRes.status, 409);

    // Create Client B in a free slot (16:00) then try drag-moving into 14:00 -> must also fail with 409
    const freeRes = await fetch(`${baseUrl}/api/appointments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        client_name: 'Cliente Horário B',
        client_phone: '(83) 99222-2222',
        service_name: 'Penteado Escultural & Noivas',
        category: 'Penteados',
        date: '2027-03-15',
        time: '16:00',
        price: 290,
        status: 'confirmado',
      }),
    });
    assert.equal(freeRes.status, 201);
    const createdB = (await freeRes.json()) as { appointment: { id: number } };

    const dragConflictRes = await fetch(`${baseUrl}/api/appointments/${createdB.appointment.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ date: '2027-03-15', time: '14:00' }),
    });
    assert.equal(dragConflictRes.status, 409);
  });
});
