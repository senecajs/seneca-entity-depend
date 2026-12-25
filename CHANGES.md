# Changes

## 0.7.0 2026-12-25

First entry of this change log. Earlier versions are on npm and in the git
history.

* Seneca 4: the peer dependency is `seneca` `^4.0.0`. Seneca 3 users stay on
  `@seneca/entity-depend@0.6`. The plugin declared no peer dependencies
  before.
* The peer dependencies `@seneca/entity` `^29.0.0` and
  `@seneca/entity-history` `^0.8.0` are new. The plugin has always needed
  both plugins, but did not declare them. Load them by their full names, and
  before this plugin. Do not load `promisify`: Seneca 4 has promises built in.
* Node.js 24 or later (`engines.node` `>=24`).
* Fixed: `make:child` failed with a `TypeError` when the message had the
  documented `parent_id` instead of `parent`.
* Fixed: a function in the `replace` property of `make:child` was stored as
  the value of the field. It is now called with `(field, child, parent, msg)`,
  and its result is the value.
* The package lists the `files` that it ships: the build output, its
  TypeScript source, and this file. The tests and coverage reports are no
  longer in the package.
* The tests run on the Node.js test runner (`node:test`) with
  `node:assert/strict` and keep the 70% line coverage threshold. `@hapi/lab`,
  `@hapi/code`, `lab-transform-typescript`, `seneca-promisify` and
  `package-lock.json` are removed. The repository has an `.nvmrc` that selects
  Node.js 24.
