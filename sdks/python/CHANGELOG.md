# Changelog

## [0.22.0](https://github.com/kadoa-org/kadoa-sdks/compare/python-sdk-v0.21.0...python-sdk-v0.22.0) (2026-12-08)


### ⚠ BREAKING CHANGES

* **node-sdk:** AssistantService takes a ChatsService instead of the v5 AgentApi, and AgentApiInterface is no longer exported. Workflow update results drop alreadyBootstrapped and realtimePlacementPolicy; resume() may return a null jobId; stop() reports delivery "episode_stale" instead of the interrupt delivery states. getTimeline() throws NOT_FOUND for a workflow without a chat.
* **spec:** WorkspaceQuotas no longer has workspaceType, limits.extractedRows, used.totalWorkflows, used.active35Workflows, used.contractActiveWorkflowSlots, used.previousContractActiveWorkflows, used.previousContractActiveWorkflowSlots, used.extractedRowsThisPeriod, used.extractedRowsAllTime or previousBillingPeriod.

### Features

* **node-sdk:** replace the workflow assistant with v6 agent chats ([#392](https://github.com/kadoa-org/kadoa-sdks/issues/392)) ([4ac955a](https://github.com/kadoa-org/kadoa-sdks/commit/4ac955a52266760ee6ccb0073557b9b25e9658b0))


### Bug Fixes

* **deps:** resolve 138 dependabot security alerts ([#397](https://github.com/kadoa-org/kadoa-sdks/issues/397)) ([d04b1a6](https://github.com/kadoa-org/kadoa-sdks/commit/d04b1a6d6cb4a72bccd1d10e9f437c4526568df1))


### Miscellaneous Chores

* **spec:** update OpenAPI spec ([#391](https://github.com/kadoa-org/kadoa-sdks/issues/391)) ([db46397](https://github.com/kadoa-org/kadoa-sdks/commit/db4639754883f01c759f07d577319561d12ba5e0))

## [0.21.0](https://github.com/kadoa-org/kadoa-sdks/compare/python-sdk-v0.20.0...python-sdk-v0.21.0) (2026-11-11)


### ⚠ BREAKING CHANGES

* Workflow list and detail response models no longer include runCosts, and workflow run history models no longer include the internal credits field. Internal accounting and account balances are unchanged.
* Node `client.crawler` and its exported crawler types (`CrawlerDomain`, `createCrawlerDomain`, `CrawlerConfigService`, `CrawlerSessionService` and the crawler request/response types), and Python `client.crawler` and `CrawlApi`, are removed.
* Add data quality rules, remove retired data validation ([#380](https://github.com/kadoa-org/kadoa-sdks/issues/380))

### Features

* Add data quality rules, remove retired data validation ([#380](https://github.com/kadoa-org/kadoa-sdks/issues/380)) ([c688c54](https://github.com/kadoa-org/kadoa-sdks/commit/c688c54772a0742347b22c03a4d0e0ac08f302e3))
* **python-sdk:** backfill parity vs node-sdk (KAD-7030) ([#301](https://github.com/kadoa-org/kadoa-sdks/issues/301)) ([a876109](https://github.com/kadoa-org/kadoa-sdks/commit/a876109a0a607c1104562cb3367f213818eaff5a))
* remove client.crawler ([#385](https://github.com/kadoa-org/kadoa-sdks/issues/385)) ([0b612fa](https://github.com/kadoa-org/kadoa-sdks/commit/0b612fa27190ea75b8f11eb91c8aa88f41cae8dc))
* support template-specific workflow instructions in SDKs ([3848360](https://github.com/kadoa-org/kadoa-sdks/commit/38483600d59438130c140a86d7315c4ab875eb9f))


### Bug Fixes

* align SDK contracts and documentation snippets ([#335](https://github.com/kadoa-org/kadoa-sdks/issues/335)) ([79c1ccc](https://github.com/kadoa-org/kadoa-sdks/commit/79c1ccc195fe42626de02be0125e9e887503b7f6))
* remove legacy workflow run costs from SDK contracts ([3404cca](https://github.com/kadoa-org/kadoa-sdks/commit/3404cca1fc5aad4cedd6f2787620803261061d39))

## [0.20.0](https://github.com/kadoa-org/kadoa-sdks/compare/python-sdk-v0.19.0...python-sdk-v0.20.0) (2026-04-28)


### Features

* **spec:** add validating state to workflow run history ([#281](https://github.com/kadoa-org/kadoa-sdks/issues/281)) ([ed4cbb6](https://github.com/kadoa-org/kadoa-sdks/commit/ed4cbb68f3c8675aff4fa1448b3b5ba6b98cf84e))

## [0.19.0](https://github.com/kadoa-org/kadoa-sdks/compare/python-sdk-v0.18.5...python-sdk-v0.19.0) (2026-04-24)


### Features

* add pause() method to WorkflowsCoreService ([#273](https://github.com/kadoa-org/kadoa-sdks/issues/273)) ([0611dbd](https://github.com/kadoa-org/kadoa-sdks/commit/0611dbd0ac7165490ed8b47dd7cfc108b4b18282))

## [0.18.5](https://github.com/kadoa-org/kadoa-sdks/compare/python-sdk-v0.18.4...python-sdk-v0.18.5) (2026-04-15)


### Bug Fixes

* trigger SDK release for extraction changes ([#265](https://github.com/kadoa-org/kadoa-sdks/issues/265)) ([c9842f3](https://github.com/kadoa-org/kadoa-sdks/commit/c9842f37bfd6e66d3f0f54b7ea4080afd15330ba))

## [0.18.4](https://github.com/kadoa-org/kadoa-sdks/compare/python-sdk-v0.18.3...python-sdk-v0.18.4) (2026-03-23)


### Bug Fixes

* handle realtime draining reconnects ([#240](https://github.com/kadoa-org/kadoa-sdks/issues/240)) ([e1f69bb](https://github.com/kadoa-org/kadoa-sdks/commit/e1f69bbfad6d75f9e49c15604ad650d245d9376b))

## [0.18.3](https://github.com/kadoa-org/kadoa-sdks/compare/python-sdk-v0.18.2...python-sdk-v0.18.3) (2026-03-10)


### Bug Fixes

* **python-sdk:** correct version string from 0.18.2rc3 to 0.18.2 ([#234](https://github.com/kadoa-org/kadoa-sdks/issues/234)) ([be5e35c](https://github.com/kadoa-org/kadoa-sdks/commit/be5e35cbed94e0cc6c95e5e68ffca00fd3a9a584))

## [0.18.2](https://github.com/kadoa-org/kadoa-sdks/compare/python-sdk-v0.18.1...python-sdk-v0.18.2) (2026-03-10)


### Bug Fixes

* **python-sdk:** add missing top-level exports for fetch data types ([#229](https://github.com/kadoa-org/kadoa-sdks/issues/229)) ([6b8572c](https://github.com/kadoa-org/kadoa-sdks/commit/6b8572c9eb7d248720a39555681728d90a01159c))

## [0.18.1](https://github.com/kadoa-org/kadoa-sdks/compare/python-sdk-v0.18.0...python-sdk-v0.18.1) (2026-02-17)


### Bug Fixes

* **python-sdk:** remove create/update rule and sync workflow state enum ([06e93fa](https://github.com/kadoa-org/kadoa-sdks/commit/06e93fa33d322dacc2c8dfac62941d04190f5c9e))

## [0.18.0](https://github.com/kadoa-org/kadoa-sdks/compare/python-sdk-v0.17.3...python-sdk-v0.18.0) (2025-12-18)


### Features

* **node-sdk,python-sdk:** add crawler domain ([#192](https://github.com/kadoa-org/kadoa-sdks/issues/192)) ([fd26160](https://github.com/kadoa-org/kadoa-sdks/commit/fd2616055dcd9aa85ed3a8dbef996033cb9b5939))
* **node-sdk,python-sdk:** add type-safe schema field validation ([#188](https://github.com/kadoa-org/kadoa-sdks/issues/188)) ([2e81764](https://github.com/kadoa-org/kadoa-sdks/commit/2e81764fd2fd39fb1e5e1a0be2049729aa9c0e25))


### Bug Fixes

* improve test isolation and sync Python SDK with Node.js ([#195](https://github.com/kadoa-org/kadoa-sdks/issues/195)) ([a12867e](https://github.com/kadoa-org/kadoa-sdks/commit/a12867ece56393331f22ed9c1dcd744070a9144e))

## [0.17.3](https://github.com/kadoa-org/kadoa-sdks/compare/python-sdk-v0.17.2...python-sdk-v0.17.3) (2025-11-24)


### Bug Fixes

* **python-sdk:** update core HTTP and ACL handling ([061577c](https://github.com/kadoa-org/kadoa-sdks/commit/061577c372226e71b3a3792432de16ed339a4f8b))

## [0.17.2](https://github.com/kadoa-org/kadoa-sdks/compare/python-sdk-v0.17.1...python-sdk-v0.17.2) (2025-11-20)


### Miscellaneous Chores

* **spec:** update OpenAPI spec ([#168](https://github.com/kadoa-org/kadoa-sdks/issues/168)) ([99d1116](https://github.com/kadoa-org/kadoa-sdks/commit/99d111653d888bc37f98e97871d4fdc7a5a11a1e))
* update kadoa-sdk version to 0.17.1 ([c81f629](https://github.com/kadoa-org/kadoa-sdks/commit/c81f6293f3fd5d47f725e3b6521a2bc28e9a1c24))

## [0.17.1](https://github.com/kadoa-org/kadoa-sdks/compare/python-sdk-v0.17.0...python-sdk-v0.17.1) (2025-11-18)


### Bug Fixes

* skip entity detection for agentic-navigation and require userPrompt ([#167](https://github.com/kadoa-org/kadoa-sdks/issues/167)) ([403a884](https://github.com/kadoa-org/kadoa-sdks/commit/403a884210f45682b643a8fd893d2424ccdf346e))


### Miscellaneous Chores

* **main:** release python-sdk 0.17.0 ([#154](https://github.com/kadoa-org/kadoa-sdks/issues/154)) ([5477e06](https://github.com/kadoa-org/kadoa-sdks/commit/5477e06d36a44e3121972847e6e43fad7439b20c))
* regenerate SDKs after PR [#156](https://github.com/kadoa-org/kadoa-sdks/issues/156) breaking changes ([0d73a3a](https://github.com/kadoa-org/kadoa-sdks/commit/0d73a3a00ab12c84520de5813bf9d1c2d7e6b7c6))
* **spec:** update OpenAPI spec ([#156](https://github.com/kadoa-org/kadoa-sdks/issues/156)) ([f1ca2b9](https://github.com/kadoa-org/kadoa-sdks/commit/f1ca2b9b395842abd727460e28624a52a71535cb))

## [0.17.0](https://github.com/kadoa-org/kadoa-sdks/compare/python-sdk-v0.7.0...python-sdk-v0.17.0) (2025-11-12)


### Features

* add version check on client initialization ([698e02b](https://github.com/kadoa-org/kadoa-sdks/commit/698e02bc9904048a28313e815e3085ee2fed075b))
* make workflow name optional ([7796292](https://github.com/kadoa-org/kadoa-sdks/commit/77962921cb7edd336cfd84d8a0ed1fa727735b07))
* Modernize Python SDK and align with Node.js functionality ([#133](https://github.com/kadoa-org/kadoa-sdks/issues/133)) ([6794c9f](https://github.com/kadoa-org/kadoa-sdks/commit/6794c9fdbf76a6c01ac2b15f350abd66f7780e6e))
* **node-sdk:** make entity optional in schema builder API (KAD-3462) ([#101](https://github.com/kadoa-org/kadoa-sdks/issues/101)) ([12e8027](https://github.com/kadoa-org/kadoa-sdks/commit/12e8027296379b842c281a85179073bc955745d9))
* **spec:** update spec fingerprint ([5afb9bb](https://github.com/kadoa-org/kadoa-sdks/commit/5afb9bb5660f20b22103690477dfe02665cf3713))
* **spec:** update spec fingerprint ([100820b](https://github.com/kadoa-org/kadoa-sdks/commit/100820b1d0f3280c63776eca00508b061d8c5076))
* **spec:** update spec fingerprint ([a1ef20f](https://github.com/kadoa-org/kadoa-sdks/commit/a1ef20f05bfe82230403a3f8aaa10b9443580bfc))
* **spec:** update spec fingerprint ([ce5813f](https://github.com/kadoa-org/kadoa-sdks/commit/ce5813f26347cea91c38ab0aabab83ad2f4e0b28))
* **spec:** update spec fingerprint ([c7fd61d](https://github.com/kadoa-org/kadoa-sdks/commit/c7fd61d173aa8c25bac52999a15259089c20f2b9))


### Bug Fixes

* handle workflow entity field and displayState DELETED enum value ([3405973](https://github.com/kadoa-org/kadoa-sdks/commit/340597398f2dd4fda9752bc973d6f490445744ad))
* **node-sdk:** add workflow update/delete and real-time extraction support ([56f0fbf](https://github.com/kadoa-org/kadoa-sdks/commit/56f0fbfa33cf398a8aca9b2d9619d8621ad3c4b0))
* **python-sdk:** add SSL certificate verification using certifi ([6e0de23](https://github.com/kadoa-org/kadoa-sdks/commit/6e0de239b3528859b6271131ec619ef7ecb865f8))
* **python-sdk:** export settings module from core and bump version to 0.8.0rc4 ([20a2765](https://github.com/kadoa-org/kadoa-sdks/commit/20a2765f3efad9655950817890b999057028e305))
* **python-sdk:** remove workflow displayState enum patch ([0bf8b0e](https://github.com/kadoa-org/kadoa-sdks/commit/0bf8b0ebfb37f8e8b799f6faba2114b65ed0da4e))
* **python-sdk:** use getattr instead of .get() for Pydantic response objects in seeder ([6ce43e0](https://github.com/kadoa-org/kadoa-sdks/commit/6ce43e0d747eff61b0e9b25781123c8871ea07fd))
* **python-sdk:** webhook channel config serialization issue ([f9b1972](https://github.com/kadoa-org/kadoa-sdks/commit/f9b1972dbcf998974d4846a6c365b53d5799d909))


### Miscellaneous Chores

* bump Python SDK version to 0.8.0rc5 ([8c47937](https://github.com/kadoa-org/kadoa-sdks/commit/8c47937a132a1de5d1b5d4031723fa52dc6478cc))
* bump Python SDK version to 0.8.0rc6 ([ce1a18e](https://github.com/kadoa-org/kadoa-sdks/commit/ce1a18e374bc7f76e34ad1e0d1c35cbb0b9dd368))
* **deps-dev:** bump @types/bun from 1.3.0 to 1.3.1 ([#112](https://github.com/kadoa-org/kadoa-sdks/issues/112)) ([20b8fa1](https://github.com/kadoa-org/kadoa-sdks/commit/20b8fa1704e0d21aa2996caabdf8c577424f7283))
* **deps-dev:** bump @types/node in /examples/node-examples ([#94](https://github.com/kadoa-org/kadoa-sdks/issues/94)) ([94f64a7](https://github.com/kadoa-org/kadoa-sdks/commit/94f64a78b55f68b5e3293361e88595d72783d2ed))
* **deps-dev:** bump @types/node in /tools/codegen ([#98](https://github.com/kadoa-org/kadoa-sdks/issues/98)) ([ec79d81](https://github.com/kadoa-org/kadoa-sdks/commit/ec79d8158a27dbf643f1d35c93530a92eca70c91))
* **deps:** bump @openapitools/openapi-generator-cli in /tools/codegen ([#96](https://github.com/kadoa-org/kadoa-sdks/issues/96)) ([a600e5c](https://github.com/kadoa-org/kadoa-sdks/commit/a600e5c9f9160eed7788e69cb82fdb2717a1b1bc))
* **main:** release python-sdk 0.17.0 ([#151](https://github.com/kadoa-org/kadoa-sdks/issues/151)) ([7d8dd3f](https://github.com/kadoa-org/kadoa-sdks/commit/7d8dd3f9a3d627bc1cffbc62fd4a0035545d3d26))
* **node-sdk:** release 0.17.0 ([523a17e](https://github.com/kadoa-org/kadoa-sdks/commit/523a17e6e449676bdbd67568f1b116af2c1cba49))
* **python-sdk:** bump version to 0.8.0rc12 ([bd4d8fe](https://github.com/kadoa-org/kadoa-sdks/commit/bd4d8fee85e1974a17fbee601e904104461192bd))
* **python-sdk:** bump version to 0.8.0rc13 ([9f96326](https://github.com/kadoa-org/kadoa-sdks/commit/9f9632674915e335dc1ea3082abd0784fe533ab6))
* **python-sdk:** bump version to 0.8.0rc13 ([4e4f585](https://github.com/kadoa-org/kadoa-sdks/commit/4e4f5851b64656dace91f3ce0cbb294eb7252ebf))
* **python-sdk:** bump version to 0.8.0rc3 ([8497611](https://github.com/kadoa-org/kadoa-sdks/commit/8497611c73858ff10599c13129cb04b217538d9f))
* **python-sdk:** bump version to 0.8.0rc7 ([2bcfd41](https://github.com/kadoa-org/kadoa-sdks/commit/2bcfd41698671e1ee5f98fec9180e23720b53c64))
* **python-sdk:** bump version to 0.8.0rc9 ([fd30388](https://github.com/kadoa-org/kadoa-sdks/commit/fd303887b2c337c2109589c5025373ff2d46e371))
* **python-sdk:** improve type annotations in data fetcher service and bump version to 0.8.0rc11 ([26939be](https://github.com/kadoa-org/kadoa-sdks/commit/26939bed5a2ca156a9b8aea6861d1fb95c4a5f3f))
* **python-sdk:** prepare 0.8.0rc3 release ([3ff8d10](https://github.com/kadoa-org/kadoa-sdks/commit/3ff8d1049c63e4791a5f3f00693edac5ceea5413))
* **python-sdk:** update documentation and test references ([d30858f](https://github.com/kadoa-org/kadoa-sdks/commit/d30858f4f3fe43e10f9478902cc1a2a0f88ac6a4))
* **python-sdk:** update Python requirement to 3.12+ and bump version to 0.8.0rc8 ([989d001](https://github.com/kadoa-org/kadoa-sdks/commit/989d0016b885e90910578fa47f9e5ec8c4240c48))
* **python-sdk:** update SDK with py.typed and improvements ([09e4d1f](https://github.com/kadoa-org/kadoa-sdks/commit/09e4d1f0b8b75c63202301ed172da545162bb0b7))
* remove debug print statement from workflow manager service ([770bec9](https://github.com/kadoa-org/kadoa-sdks/commit/770bec994ef104856f6fa285496cd2f86442de0b))
* **spec:** update OpenAPI spec ([#100](https://github.com/kadoa-org/kadoa-sdks/issues/100)) ([46631ff](https://github.com/kadoa-org/kadoa-sdks/commit/46631ffa9b13e3ce0f21d7d9551d37688c2d64aa))
* **spec:** update OpenAPI spec ([#148](https://github.com/kadoa-org/kadoa-sdks/issues/148)) ([3b855fe](https://github.com/kadoa-org/kadoa-sdks/commit/3b855fe6197e22f36e6fe86e308a13596db38f7f))
* **spec:** update OpenAPI spec ([#34](https://github.com/kadoa-org/kadoa-sdks/issues/34)) ([76b0093](https://github.com/kadoa-org/kadoa-sdks/commit/76b009372a2a163533cbae2624e44c3ba85cdedb))
* **spec:** update OpenAPI spec ([#51](https://github.com/kadoa-org/kadoa-sdks/issues/51)) ([eec722e](https://github.com/kadoa-org/kadoa-sdks/commit/eec722e747c265cb5d5538185626c4b02b2a782f))
* **spec:** update OpenAPI spec ([#54](https://github.com/kadoa-org/kadoa-sdks/issues/54)) ([6e1a6a8](https://github.com/kadoa-org/kadoa-sdks/commit/6e1a6a8910c77ce1f5171e151957b89938ebbedc))
* **spec:** update OpenAPI spec ([#66](https://github.com/kadoa-org/kadoa-sdks/issues/66)) ([ab44f94](https://github.com/kadoa-org/kadoa-sdks/commit/ab44f946ba0e6da9f5ffc383eaeedcb4fe932bc9))
* **spec:** update OpenAPI spec ([#67](https://github.com/kadoa-org/kadoa-sdks/issues/67)) ([af0d253](https://github.com/kadoa-org/kadoa-sdks/commit/af0d253b6a73fd5f498dd870c533e6e24190180c))
* **spec:** update OpenAPI spec ([#81](https://github.com/kadoa-org/kadoa-sdks/issues/81)) ([a6ca334](https://github.com/kadoa-org/kadoa-sdks/commit/a6ca3348b5000fa4672118eecb0778f8c3453cc7))
* **spec:** update OpenAPI spec ([#86](https://github.com/kadoa-org/kadoa-sdks/issues/86)) ([ca6b132](https://github.com/kadoa-org/kadoa-sdks/commit/ca6b132f4dbb2b62c73c6409b5191354ccdef236))
* **spec:** update OpenAPI spec ([#92](https://github.com/kadoa-org/kadoa-sdks/issues/92)) ([57cb113](https://github.com/kadoa-org/kadoa-sdks/commit/57cb113cd6f18ceed8875e5b640522334f6c853b))
* update generated code and dependencies ([f394086](https://github.com/kadoa-org/kadoa-sdks/commit/f3940865532803e77c899da1ded9bae0bb7fd595))


### Code Refactoring

* **node-sdk:** restructure with domain-first architecture and ACLs ([3c70296](https://github.com/kadoa-org/kadoa-sdks/commit/3c702969162a340faf4c734e6f0293308f5760de))
* **python-sdk:** remove base_url from KadoaClientConfig ([9a42fde](https://github.com/kadoa-org/kadoa-sdks/commit/9a42fde20b23987aa2c090054bad51c05a0dfbc8))
* **python-sdk:** replace manual types with generated models ([4257a05](https://github.com/kadoa-org/kadoa-sdks/commit/4257a055b9c25d57fa10db59feb41501249d6729))

## [0.7.0](https://github.com/kadoa-org/kadoa-sdks/compare/python-sdk-v0.6.1...python-sdk-v0.7.0) (2025-09-09)


### Features

* add automated dependency security auditing ([1b633ed](https://github.com/kadoa-org/kadoa-sdks/commit/1b633ed8af3b56e6815e72d959cda9c540f99a17))

## [0.6.1](https://github.com/kadoa-org/kadoa-sdks/compare/python-sdk-v0.6.0...python-sdk-v0.6.1) (2025-09-09)


### Miscellaneous Chores

* **spec:** update OpenAPI spec ([#22](https://github.com/kadoa-org/kadoa-sdks/issues/22)) ([7146e40](https://github.com/kadoa-org/kadoa-sdks/commit/7146e40b8c6f4cb9055d09593f56db4c2533ca5b))

## [0.6.0](https://github.com/kadoa-org/kadoa-sdks/compare/python-sdk-v0.5.0...python-sdk-v0.6.0) (2025-09-08)


### ⚠ BREAKING CHANGES

* **python-sdk:** Complete API redesign - migrated from functional to OO pattern
    - Replace initialize_sdk() with new KadoaClient() class instantiation
    - Move run_extraction() to client.extraction.run() method
    - Reorganize file structure into core/ and extraction/services/ directories
    - Consolidate exceptions, events, and utilities under core/
    - Extract business logic into service classes
    - Align architecture with Node SDK refactoring for consistency

### Features

* add SDK identification headers to all API requests ([19ba4d4](https://github.com/kadoa-org/kadoa-sdks/commit/19ba4d4b42e76b70bc3d1f37a5fc677a59458132))


### Bug Fixes

* **python-examples:** remove unnecessary asyncio usage ([21a84f9](https://github.com/kadoa-org/kadoa-sdks/commit/21a84f96c264b6a17972a70433961373f8b9af5e))


### Code Refactoring

* **python-sdk:** migrate from functional to object-oriented architecture ([0dd0108](https://github.com/kadoa-org/kadoa-sdks/commit/0dd01085cbe05534a36b1df44b9acb7e80e8245a))


### Documentation

* update SDK READMEs to reflect new OO API ([35996a0](https://github.com/kadoa-org/kadoa-sdks/commit/35996a07e903d0486480f6e305d4714beeb4ae07))


### Tests

* restructure test directories and improve test documentation ([3add243](https://github.com/kadoa-org/kadoa-sdks/commit/3add24317e1ed55049a88a998986a0144e30ce12))


### Styles

* apply Python formatter (Black) to all Python SDK files ([14a3ef2](https://github.com/kadoa-org/kadoa-sdks/commit/14a3ef29a1a393d16ad95bebdc9d6f90198ec635))

## [0.5.0](https://github.com/kadoa-org/kadoa-sdks/compare/python-sdk-v0.4.0...python-sdk-v0.5.0) (2025-09-05)


### ⚠ BREAKING CHANGES

* The main entry point has been renamed from initializeApp() to KadoaSDK() in both Node.js and Python SDKs. Users will need to update their imports and initialization code.

### Features

* **python:** align extraction API with Node and improve typing\n\n- Introduce max_records (replace data_limit) and propagate through flow\n- Use typed CreateWorkflowOptions and openapi client models\n- Simplify HTTP error handling; add from error chaining\n- Clean imports, add lint targets, minor example/test fixes\n\nBREAKING CHANGE: ExtractionOptions now uses max_records instead of data_limit ([3068fcc](https://github.com/kadoa-org/kadoa-sdks/commit/3068fcce0d474c2e30fd824daba5205968e1e458))


### Code Refactoring

* rename initializeApp to KadoaSDK for better consistency ([8a18891](https://github.com/kadoa-org/kadoa-sdks/commit/8a18891ff0f7d23c7f453e935028820e2cfe460e))

## [0.4.0](https://github.com/kadoa-org/kadoa-sdks/compare/python-sdk-v0.3.2...python-sdk-v0.4.0) (2025-09-05)


### Features

* **spec:** update spec fingerprint ([e690fc1](https://github.com/kadoa-org/kadoa-sdks/commit/e690fc100a62612d540868ddcddf3872b4593833))


### Miscellaneous Chores

* add spec fingerprint files and workflow ([62bec84](https://github.com/kadoa-org/kadoa-sdks/commit/62bec8467582ac1110712a9be80dcdf2540587e8))

## [0.3.2](https://github.com/kadoa-org/kadoa-sdks/compare/python-sdk-v0.3.1...python-sdk-v0.3.2) (2025-09-05)


### Miscellaneous Chores

* add initial CHANGELOG.md files for all packages ([ecb9cb5](https://github.com/kadoa-org/kadoa-sdks/commit/ecb9cb50fe58d5fc0f7b6df17b165a7f30941ab3))
* trigger release-please with new PAT ([e3b443c](https://github.com/kadoa-org/kadoa-sdks/commit/e3b443c9eaee6687ef4de03bf312a49ffa612ace))

## 0.3.1 (2025-01-05)

### Features

* Initial release of kadoa-python-sdk
* Core extraction functionality with workflow management  
* Comprehensive type hints and dataclasses
* Auto-generated OpenAPI client
* Support for synchronous and asynchronous extraction modes
* Built-in error handling and retry mechanisms
* Full Python 3.8+ compatibility
