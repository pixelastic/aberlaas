---
title: Lint YAML
---

YAML linting and fixing is done by [ESLint][1], with the [eslint-plugin-yml][2]
plugin.

Only `.yml` files are handled. `.yaml` files are ignored.

## Configuration

The default configuration enables the standard rules of `eslint-plugin-yml`.
Strings are quoted with single quotes, and plain scalars are preferred when a
string does not need quotes.

The rules that sort keys and sequence values are turned off, so your keys stay
in the order you wrote them.

## CircleCI

If you have the [official CircleCI command-line tool][3] available in your
`$PATH`, your CircleCI config (located in `.circleci/config.yml`) will also be
linted through it.

[1]: https://eslint.org/
[2]: https://ota-meshi.github.io/eslint-plugin-yml/
[3]: https://github.com/CircleCI-Public/circleci-cli
