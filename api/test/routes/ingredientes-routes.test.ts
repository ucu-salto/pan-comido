import { test } from 'node:test'
import * as assert from 'node:assert'
import { build } from '../helper.js'

test('las rutas de ingredientes están en /Ingredientes (con mayúscula, como las usa el front)', async (t) => {
  process.env.FRONT_URL = process.env.FRONT_URL || 'http://localhost:4200'
  const app = await build(t)

  assert.equal(app.hasRoute({ method: 'GET', url: '/Ingredientes' }), true)
  assert.equal(app.hasRoute({ method: 'GET', url: '/Ingredientes/:id_ingrediente' }), true)
})
