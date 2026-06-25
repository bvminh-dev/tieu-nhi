#!/usr/bin/env node
'use strict';

// T10 — entry point. Chạy được trực tiếp qua `npx github:bvminh-dev/tieu-nhi init` (no-build).
const { main } = require('../src/cli');

process.exit(main(process.argv.slice(2)));
