import { after, before, test } from "node:test";
import { build } from "../helper.js";
import assert from "node:assert";
import type {Cliente, ClienteInput} from "../../src/models/clientes-model.ts";
import { randomBytes } from "node:crypto";
import { clientesRepository } from "../../src/repositories/cliente-repo.ts";

function telefonoAleatorio(): string {
  return randomBytes(4).readUInt32BE(0).toString();
}

before(async () => {
  console.log("BEFORE clientes tests");
});

after(async () => {
  console.log("AFTER clientes tests");
});

test("get/clientes", async (t) => {
  //ARRANGE
  const fastify = await build(t);  
  const aleatorio: string = randomBytes(10).toString("hex");
  const telefono = telefonoAleatorio();
  const datosCliente: ClienteInput = {
      nombre: aleatorio,
      email: aleatorio + "@test.com",
      username: aleatorio,
      telefono,
      saldo: 0,
      rol: "ADMIN",
      id_cliente: 0
  };
  const clienteCreado = await clientesRepository.create(datosCliente);

    //ACT
    const res = await fastify.inject({
        url: "/clientes",
    });
    const clientes: Cliente[] = JSON.parse(res.payload);
    const clienteEnListado = clientes.find(
        (c) => c.id_cliente === clienteCreado.id_cliente,
    );

    //ASSERT
    assert.deepStrictEqual(clienteEnListado, clienteCreado);
});

test("post/clientes", async (t) => {
  //ARRANGE
  const fastify = await build(t);
  const aleatorio: string = randomBytes(10).toString("hex");
  const telefono = telefonoAleatorio();
  const datosCliente: ClienteInput = {
      nombre: aleatorio,
      email: aleatorio + "@test.com",
      username: aleatorio,
      telefono,
      saldo: 0,
      rol: "ADMIN",
      id_cliente: 0
  };
  //ACT
  const res = await fastify.inject({
    method: "POST",
    url: "/clientes",
    payload: datosCliente,
  });
  const clienteCreadoDesdeApi: Cliente = JSON.parse(res.payload);

  //ASSERT
  assert.equal(res.statusCode, 201);
  assert.ok(clienteCreadoDesdeApi.id_cliente > 0);
  assert.equal(clienteCreadoDesdeApi.username, datosCliente.username);
  assert.equal(clienteCreadoDesdeApi.nombre, datosCliente.nombre);
  assert.equal(clienteCreadoDesdeApi.email, datosCliente.email);
  assert.equal(clienteCreadoDesdeApi.telefono, telefono);
  assert.equal(clienteCreadoDesdeApi.rol, "CLIENTE");
});

test("put/clientes/:id_cliente", async (t) => {
  const fastify = await build(t);
  const aleatorio = randomBytes(10).toString("hex");
  const telefono = telefonoAleatorio();
  const telefonoActualizado = telefonoAleatorio();
  const clienteCreado = await clientesRepository.create({
    nombre: aleatorio,
    email: `${aleatorio}@test.com`,
    username: aleatorio,
    telefono,
    saldo: 0,
    rol: "ADMIN",
    id_cliente: 0,
  });
  const datosActualizados: ClienteInput = {
    nombre: `${aleatorio} actualizado`,
    email: `${aleatorio}.actualizado@test.com`,
    username: randomBytes(9).toString("hex"),
    telefono: telefonoActualizado,
    saldo: 0,
    rol: "CLIENTE",
    id_cliente: clienteCreado.id_cliente,
  };

  const res = await fastify.inject({
    method: "PUT",
    url: `/clientes/${clienteCreado.id_cliente}`,
    payload: datosActualizados,
  });
  const clienteActualizado: Cliente = JSON.parse(res.payload);

  assert.equal(res.statusCode, 200);
  assert.equal(clienteActualizado.id_cliente, clienteCreado.id_cliente);
  assert.equal(clienteActualizado.username, datosActualizados.username);
  assert.equal(clienteActualizado.nombre, datosActualizados.nombre);
  assert.equal(clienteActualizado.email, datosActualizados.email);
  assert.equal(clienteActualizado.telefono, telefonoActualizado);
});

test("patch/clientes/:id_cliente", async (t) => {
  const fastify = await build(t);
  const aleatorio = randomBytes(10).toString("hex");
  const telefono = telefonoAleatorio();
  const clienteCreado = await clientesRepository.create({
    nombre: aleatorio,
    email: `${aleatorio}@test.com`,
    username: aleatorio,
    telefono,
    saldo: 0,
    rol: "ADMIN",
    id_cliente: 0,
  });
  const nombreActualizado = `${aleatorio} actualizado`;

  const res = await fastify.inject({
    method: "PATCH",
    url: `/clientes/${clienteCreado.id_cliente}`,
    payload: { nombre: nombreActualizado },
  });
  const clienteActualizado: Cliente = JSON.parse(res.payload);

  assert.equal(res.statusCode, 200);
  assert.equal(clienteActualizado.id_cliente, clienteCreado.id_cliente);
  assert.equal(clienteActualizado.nombre, nombreActualizado);
  assert.equal(clienteActualizado.username, aleatorio);
  assert.equal(clienteActualizado.email, `${aleatorio}@test.com`);
  assert.equal(clienteActualizado.telefono, telefono);
});

test("delete/clientes/:id_cliente", async (t) => {
  const fastify = await build(t);
  const aleatorio = randomBytes(10).toString("hex");
  const telefono = telefonoAleatorio();
  const clienteCreado = await clientesRepository.create({
    nombre: aleatorio,
    email: `${aleatorio}@test.com`,
    username: aleatorio,
    telefono,
    saldo: 0,
    rol: "ADMIN",
    id_cliente: 0,
  });

  const res = await fastify.inject({
    method: "DELETE",
    url: `/clientes/${clienteCreado.id_cliente}`,
  });

  assert.equal(res.statusCode, 204);
    const clienteDesactivado = await clientesRepository.getById(clienteCreado.id_cliente);
    assert.equal(clienteDesactivado?.activo, false);
});