// one development build into tmp-e2/dev: React says its warnings there. No server.
const path = require('path'); const D = '/root/.npm/_npx/70db1dc30ef69039/node_modules/'; const base = '/tmp/claude-0/s/904649822862/scratchpad/deck/plugin'; process.chdir(base);
const { webpack } = require(D + 'webpack'); const gen = require(D + 'mdye-cli/src/webpack/webpack.config.js'); const c = gen({ baseDirPath: base, mode: 'development' });
c.output.path = path.join(base, '../tmp-e2/dev'); c.devtool = false; c.plugins = c.plugins.filter((p) => p.constructor.name !== 'WebpackBar'); delete c.devServer;
webpack(c).run((e, st) => { console.log(e || (st.hasErrors() ? st.toString({ all: false, errors: true }) : 'built in ' + (st.endTime - st.startTime) + ' ms')); });
