# webpack-dev-server infinite reload

Upgrading `webpack-dev-server` past [6.0.0](https://github.com/webpack/webpack-dev-server/blob/6f143e7574b000826e4ba317925b9326a8184a58/CHANGELOG.md#610) results in broken Cypress tests due to infinite page reloading.

Blocks major upgrade of `webpack-cli` to [8.0.0](https://github.com/webpack/webpack-cli/blob/cd5f2aecbb013a26c15b25d8769f3bdb0aa44bdd/CHANGELOG.md#major-changes).
