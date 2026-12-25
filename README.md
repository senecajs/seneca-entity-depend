![Seneca](http://senecajs.org/files/assets/seneca-logo.png)
> A [Seneca.js](http://senecajs.org) plugin

# @seneca/entity-depend

[![npm version](https://img.shields.io/npm/v/@seneca/entity-depend.svg)](https://npmjs.com/package/@seneca/entity-depend)
[![build](https://github.com/senecajs/seneca-entity-depend/actions/workflows/build.yml/badge.svg)](https://github.com/senecajs/seneca-entity-depend/actions/workflows/build.yml)
[![Known Vulnerabilities](https://snyk.io/test/github/senecajs/seneca-entity-depend/badge.svg)](https://snyk.io/test/github/senecajs/seneca-entity-depend)
[![Maintainability](https://api.codeclimate.com/v1/badges/0b1990c4264d66b01c50/maintainability)](https://codeclimate.com/github/senecajs/seneca-entity-depend/maintainability)
[![DeepScan grade](https://deepscan.io/api/teams/5016/projects/14231/branches/259194/badge/grade.svg)](https://deepscan.io/dashboard#view=project&tid=5016&pid=14231&bid=259194)

| ![Voxgig](https://www.voxgig.com/res/img/vgt01r.png) | This open source module is sponsored and supported by [Voxgig](https://www.voxgig.com). |
|---|---|

## Install

Version 0.7 requires Seneca 4, `@seneca/entity` 29 and
`@seneca/entity-history` 0.8 (Node.js 24 or later). Seneca 3 users stay on
`@seneca/entity-depend@0.6`.

```sh
npm install seneca@^4 @seneca/entity @seneca/entity-history @seneca/entity-depend
```

## Quick Example

Load `@seneca/entity` and `@seneca/entity-history` before this plugin.

```js
const Seneca = require('seneca')

const seneca = Seneca()
  .use('@seneca/entity')
  .use('@seneca/entity-history', { ents: ['base:shop'], wait: true })
  .use('@seneca/entity-depend')

async function run() {
  await seneca.ready()

  const parent = await seneca.entity('shop/item', { x: 1, y: 'Y' }).save$()

  // Make a copy of the parent that depends on the current parent version.
  const out = await seneca.post('sys:entity,rig:depend,make:child', {
    parent,
    replace: { y: 'YY' },
  })
  console.log(out.child.data$(false)) // { x: 1, y: 'YY', id: ... }
  console.log(out.entdep.parent_id === parent.id) // true

  await seneca.close()
}

run()
```

## More Examples

See [test/](test/) for more usage examples.

## Motivation

Handle dependency relationships on entity versions in Seneca.

## Support

If you're using this module and need help, you can:

- Post a [github issue](https://github.com/senecajs/seneca-entity-depend/issues)
- Tweet to [@senecajs](http://twitter.com/senecajs)
- Ask on the [Gitter](https://gitter.im/senecajs/seneca)

## API

### NOTE

* Only works on _@seneca/entity-history_ enabled ents (as per `ents` option of _@seneca/entity-history_).

### Message Tutorial

These can be run interactively with [seneca-repl](senecajs/seneca-repl. 
To use in code, call with `let out = await seneca.post(msg)`.

#### Create some entities
```css
> sys:entity,cmd:save,name:foo,ent:{x:1,y:'Y'} => foo1=out
{ id: <ID>, x: 1, y: 'Y' }
> sys:entity,cmd:save,name:foo,ent:{x:2,y:'YY'} => foo2=out
{ id: <ID>, x: 2, y: 'YY' }
```

#### Create a dependency
```css
> sys:entity,rig:depend,name:foo,make:child,parent_id:`$.foo1.id` => foo1c1=out
{ id: <ID>, x: 1, y: 'Y' }
```

#### Pull latest updates from parent, child's changes have precedence

Pulls all changes from previous pull point (initially the depend point).
Default is to keep child's conflicting changes.

```css
> sys:entity,rig:depend,name:foo,pull:parent,child_id:`$.foo1c1.id` => foo1c1=out
```

#### Pull latest updates from parent, parents's changes have precedence
```css
> sys:entity,rig:depend,name:foo,pull:parent,keep:parent,child_id:`$.foo1c1.id` 
    => foo1c1=out
```

#### Pull latest updates from child

Pulls all changes since previous pull point (initially the depend point).
Default is to keep parent's conflicting changes.

```css
> sys:entity,rig:depend,name:foo,pull:child,parent_id:`$.foo1.id`,child_id:`$.foo1c1.id` 
    => foo1=out
```

Keep child's conflicting changes:
```css
> sys:entity,rig:depend,name:foo,pull:child,keep:child,parent_id:`$.foo1.id`,child_id:`$.foo1c1.id` 
    => foo1=out
```

Parent to child relationship is one-to-many. Thus `pull:child` needs both 
`child_id` and `parent_id`.

#### Generate a pull request

```css
> sys:entity,rig:depend,name:foo,pull:child,make:request,parent_id:`$.foo1.id`,child_id:`$.foo1c1.id` 
    => pr0=out
```

#### Pull request operations

List pull requests against child and parent, as provided
```css
> sys:entity,rig:depend,name:foo,list:request,parent_id?,child_id?
```

Apply a pull request. Same as applying `pull` operation above.
```css
> sys:entity,rig:depend,name:foo,apply:request,request_id
```

#### Preview pull operation

See which fields are changed in parent and child.
```css
> sys:entity,rig:depend,name:foo,pull-preview:parent,child_id:`$.foo1c1.id` => preview1=out
```

#### Pull latest updates from parent, specific version

Pulls all changes from specified version. NOTE: uses _entity-history_ directly

```css
> sys:entity,rig:depend,entity:depend,ent:{name:foo,id:`$.foo1`} => h0=out.items
> sys:entity,rig:depend,name:foo,pull:parent,child_id:`$.foo1c1.id`,
    parent_ver_id:`$.h0[0].id` => foo1c1=out
```

### Implementation

### Entities

* _sys/entdep_: Dependency relationships established with `make:child`
* _sys/pullhist_: Pull history.
* _sys/pullreq_: Pull requests.

### TODO

* Patterns should support `ent` param as well as top level _base,name,id_.
* Support `make:parent`

## Contributing

The [Senecajs org](https://github.com/senecajs/) encourages open participation. If you feel you can help in any way, be it with documentation, examples, extra testing, or new features please get in touch.

### Running tests

The tests run on the Node.js test runner (Node.js 24 or later).

```sh
npm install
npm run build
npm test
```

## Background

Works with [seneca-entity](https://github.com/senecajs/seneca-entity) to manage entity dependencies.
