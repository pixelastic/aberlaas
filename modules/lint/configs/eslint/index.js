import configDocs from './docs.js';
import configJs from './js.js';
import configJson from './json.js';
import configMarkdown from './markdown.js';
import configReact from './react.js';
import configScripts from './scripts.js';
import configToml from './toml.js';
import configVitest from './vitest.js';
import configVue from './vue.js';
import configYml from './yml.js';

export default [
  ...configJs,
  ...configVitest,
  ...configReact,
  ...configVue,
  ...configJson,
  ...configMarkdown,
  ...configToml,
  ...configYml,
  ...configScripts,
  ...configDocs,
];
