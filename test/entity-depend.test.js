/* Copyright (c) 2020 voxgig and other contributors, MIT License */
'use strict'

const { test } = require('node:test')
const assert = require('node:assert/strict')

const PluginValidator = require('seneca-plugin-validator')
const Seneca = require('seneca')
const SenecaMsgTest = require('seneca-msg-test')

const Plugin = require('../')

test('validate', PluginValidator(Plugin, module))

test('plugin-load', async () => {
  return await seneca_instance(null, null).ready()
})

test('happy', async () => {
  var seneca = await seneca_instance()
  await seneca.ready()
})

test('messages', async () => {
  var seneca = await seneca_instance()

  var msgtest = SenecaMsgTest(seneca, require('./test-msgs.js'))
  await msgtest()
})

test('parent-id', async () => {
  var seneca = await seneca_instance()
  await seneca.ready()

  // The parent can be given as parent_id, with the base and name of the entity.
  var foo = await seneca.entity('zed/foo', { x: 1, y: 'Y' }).save$()
  var out = await seneca.post('sys:entity,rig:depend,make:child', {
    base: 'zed',
    name: 'foo',
    parent_id: foo.id,
  })

  assert.equal(out.ok, true)
  assert.equal(out.parent.id, foo.id)
  assert.notEqual(out.child.id, foo.id)
  assert.deepEqual(out.child.data$(false), { x: 1, y: 'Y', id: out.child.id })
  assert.equal(out.entdep.parent_id, foo.id)
  assert.equal(out.entdep.child_id, out.child.id)
})

test('replace-function', async () => {
  var seneca = await seneca_instance()
  await seneca.ready()

  // A function in replace generates the value of the field.
  var calls = []
  var foo = await seneca.entity('zed/foo', { x: 1, y: 2 }).save$()
  var out = await seneca.post('sys:entity,rig:depend,make:child', {
    parent: foo,
    replace: {
      x: (field, child, parent, msg) => {
        calls.push([field, child.id, parent.id, msg.make])
        return parent.x + 10
      },
      y: 3,
    },
  })

  assert.deepEqual(calls, [['x', undefined, foo.id, 'child']])
  assert.equal(out.child.x, 11)
  assert.equal(out.child.y, 3)
  assert.equal((await seneca.entity('zed/foo').load$(out.child.id)).x, 11)
})

test('errors', async () => {
  var seneca = await seneca_instance({ debug: { undead: true } })
  seneca.quiet()
  await seneca.ready()

  var make = 'sys:entity,rig:depend,make:child,base:zed,name:foo'

  await assert.rejects(seneca.post(make, {}), {
    code: 'missing-entity-id',
  })

  await assert.rejects(seneca.post(make, { parent: 'not-an-id' }), {
    code: 'parent-not-found',
  })

  // The entity has no history, so there is no version to depend on.
  var bar = await seneca.entity('foo/bar', { x: 1 }).save$()
  await assert.rejects(
    seneca.post('sys:entity,rig:depend,make:child', { parent: bar }),
    { code: 'no-current-version' },
  )
})

function seneca_instance(config, plugin_options) {
  return Seneca(config, { legacy: false })
    .test()
    .use('@seneca/entity')
    .use('@seneca/entity-history', { ents: ['base:zed'], wait: true })
    .use(Plugin, plugin_options)
}
