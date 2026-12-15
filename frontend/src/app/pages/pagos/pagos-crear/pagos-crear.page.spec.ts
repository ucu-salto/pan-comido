import { Location } from '@angular/common';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { vi } from 'vitest';

import { PedidosService } from '../../../services/api/pedidos.service';
import { ErrorService } from '../../../services/notification/error.service';
import { PagosService } from '../../../services/api/services/api/pagos.service';
import { PagosCrearPage } from './pagos-crear.page';

describe('PagosCrearPage', () => {
  let component: PagosCrearPage;
  let fixture: ComponentFixture<PagosCrearPage>;
  let pedidosService: { getById: ReturnType<typeof vi.fn> };
  let pagosService: { createByCliente: ReturnType<typeof vi.fn> };
  let router: { navigate: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    pedidosService = {
      getById: vi.fn().mockResolvedValue({ id_cliente: 7 }),
    };
    pagosService = {
      createByCliente: vi.fn().mockResolvedValue([]),
    };
    router = {
      navigate: vi.fn().mockResolvedValue(true),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: PedidosService, useValue: pedidosService },
        { provide: PagosService, useValue: pagosService },
        { provide: Router, useValue: router },
        { provide: Location, useValue: { back: vi.fn() } },
        {
          provide: ErrorService,
          useValue: {
            addErrorFromError: vi.fn(),
            addNotification: vi.fn(),
          },
        },
      ],
    });

    fixture = TestBed.createComponent(PagosCrearPage);
    fixture.componentRef.setInput('id_pedido', '12');
    component = fixture.componentInstance;
  });

  it('registra el pago acumulativo del cliente del pedido', async () => {
    const pago = {
      importe: 1500,
      metodo_pago: 'EFECTIVO' as const,
      id_usuario: 7,
    };

    await component.handleGuardar(pago);

    expect(pedidosService.getById).toHaveBeenCalledWith(12);
    expect(pagosService.createByCliente).toHaveBeenCalledWith(7, pago);
    expect(router.navigate).toHaveBeenCalledWith(['/admin/pagos', '12']);
  });
});
