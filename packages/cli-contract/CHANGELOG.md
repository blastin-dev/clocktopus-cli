# Changelog

## [0.18.0](https://github.com/blastin-dev/clocktopus/compare/cli-contract-v0.17.0...cli-contract-v0.18.0) (2026-12-05)


### Miscellaneous Chores

* **cli-contract:** Synchronize cli versions

## [0.17.0](https://github.com/blastin-dev/clocktopus/compare/cli-contract-v0.16.0...cli-contract-v0.17.0) (2026-12-03)


### Miscellaneous Chores

* **cli-contract:** Synchronize cli versions

## [0.16.0](https://github.com/blastin-dev/clocktopus/compare/cli-contract-v0.15.0...cli-contract-v0.16.0) (2026-11-26)


### Miscellaneous Chores

* **cli-contract:** Synchronize cli versions

## [0.15.0](https://github.com/blastin-dev/clocktopus/compare/cli-contract-v0.14.0...cli-contract-v0.15.0) (2026-11-20)


### Features

* **clk-128:** list recently delivered tasks on the task board and Herdr panel ([cab3975](https://github.com/blastin-dev/clocktopus/commit/cab3975984d2c9e0608d40fe31858d42597939e4))
* **clk-128:** list recently delivered tasks on the task board and Herdr panel ([e8b1725](https://github.com/blastin-dev/clocktopus/commit/e8b1725ed2df42e3f3625d9ef38218a253132fcb))


### Bug Fixes

* **clk-128:** read "delivered just now" for a task under a minute old, and pin the board's missing totals ([07202be](https://github.com/blastin-dev/clocktopus/commit/07202be0d93dd9421c2ffaa19e2404c7886a6593))

## [0.14.0](https://github.com/blastin-dev/clocktopus/compare/cli-contract-v0.13.0...cli-contract-v0.14.0) (2026-11-08)


### Features

* **clk-117:** list ready to ship tasks in the Herdr panel and clocktopus tasks ([af41f12](https://github.com/blastin-dev/clocktopus/commit/af41f12d761aaf96959fcbe33d1d2dedf7e1d7fe))
* **clk-117:** list ready to ship tasks in the Herdr panel and clocktopus tasks ([9db1022](https://github.com/blastin-dev/clocktopus/commit/9db1022c374b844002b8c68d63afa3940c656c26))
* **clk-122:** show each task's pull requests in the Herdr and Claude Code panels ([309accb](https://github.com/blastin-dev/clocktopus/commit/309accbd028f420627af55d097d274823d018d17))
* **clk-122:** show each task's pull requests in the Herdr and Claude Code panels ([d028c62](https://github.com/blastin-dev/clocktopus/commit/d028c625ce58290daf9786416794e2baf7919e83))


### Bug Fixes

* **clk-117:** count only listed merged tasks in a goal's board keys ([2be5806](https://github.com/blastin-dev/clocktopus/commit/2be5806641f5c3e9718eea79f5385d20ef76412e))

## [0.13.0](https://github.com/blastin-dev/clocktopus/compare/cli-contract-v0.12.0...cli-contract-v0.13.0) (2026-11-07)


### Features

* **clk-103:** add `clocktopus tasks` and the task board route it reads ([e8a8770](https://github.com/blastin-dev/clocktopus/commit/e8a8770caa4f0cda26246802b8e6682aac37aae9))
* **clk-103:** CLI task board and realtime change hints for the panels ([494b983](https://github.com/blastin-dev/clocktopus/commit/494b9833e4cda2421fd882c80cd7ed8885a7f915))
* **clk-103:** follow Clocktopus's change hints from the CLI and the Claude panel ([4d54a8e](https://github.com/blastin-dev/clocktopus/commit/4d54a8e0fc9f23554f96b76484eb65d9a2eccad5))


### Bug Fixes

* **clk-103:** keep one realtime watcher per machine and stop retrying a stage without realtime ([7f186b6](https://github.com/blastin-dev/clocktopus/commit/7f186b6c022ca8b979e3afcac568339ab9b55262))

## [0.12.0](https://github.com/blastin-dev/clocktopus/compare/cli-contract-v0.11.0...cli-contract-v0.12.0) (2026-11-04)


### Features

* **clk-84:** declare the ticket prefixes a checkout uses during init ([b74058d](https://github.com/blastin-dev/clocktopus/commit/b74058d8b379f56943a3878b69fcae00fec45192))
* **clk-87:** link the tasks a task's description mentions ([d5bbc93](https://github.com/blastin-dev/clocktopus/commit/d5bbc9330dfd969495e1a3e7c49fa65be5ef746e))


### Bug Fixes

* **clk-80:** keep a numbered task key prefix within its maximum length ([029af3e](https://github.com/blastin-dev/clocktopus/commit/029af3eaa6c2cf83f8a94d76b04340b1ed2c08a0))
* **clk-95:** list tasks while no git provider is connected ([7f66dd9](https://github.com/blastin-dev/clocktopus/commit/7f66dd927aa39054b4d8b249bfc8d5b301b83454))

## [0.11.0](https://github.com/blastin-dev/clocktopus/compare/cli-contract-v0.10.0...cli-contract-v0.11.0) (2026-10-29)


### Miscellaneous Chores

* **cli-contract:** Synchronize cli versions

## [0.10.0](https://github.com/blastin-dev/clocktopus/compare/cli-contract-v0.9.0...cli-contract-v0.10.0) (2026-10-27)


### Features

* **clk-62:** let the CLI upgrade itself however it was installed, and show its version in the session panel ([abc97d8](https://github.com/blastin-dev/clocktopus/commit/abc97d8fdd39d46fc079b770c7a24eef881c37b5))
* **clk-63:** review the work start-work just did before the developer reads it ([f123c34](https://github.com/blastin-dev/clocktopus/commit/f123c34d9faad176e24bfd123216afd9c3fd23ff))


### Bug Fixes

* **clk-56:** stop flagging correctly booked 0h commits as warnings ([#510](https://github.com/blastin-dev/clocktopus/issues/510)) ([07526c9](https://github.com/blastin-dev/clocktopus/commit/07526c9b9810394eac3b205996401d75dd0ff521))

## [0.9.0](https://github.com/blastin-dev/clocktopus/compare/cli-contract-v0.8.1...cli-contract-v0.9.0) (2026-10-25)


### Miscellaneous Chores

* **cli-contract:** Synchronize cli versions

## [0.8.1](https://github.com/blastin-dev/clocktopus/compare/cli-contract-v0.8.0...cli-contract-v0.8.1) (2026-10-20)


### Miscellaneous Chores

* **cli-contract:** Synchronize cli versions

## [0.8.0](https://github.com/blastin-dev/clocktopus/compare/cli-contract-v0.7.1...cli-contract-v0.8.0) (2026-10-15)


### Features

* **clk-23:** agent doctor warns when a managed Claude Code policy turns a content flag on ([aff60c3](https://github.com/blastin-dev/clocktopus/commit/aff60c3d22eb0cf604555a4c3efd7c3ad3fc31d2))
* **clk-2:** tell outdated CLIs to upgrade ([8896349](https://github.com/blastin-dev/clocktopus/commit/8896349462734197a1f4d5e337c8efcdb6ec432c))
* **clk-6:** tell the CLI when a newer version is out ([5d59de0](https://github.com/blastin-dev/clocktopus/commit/5d59de09fd9ea95c3bbeec2f4d5c32f463736ea1))


### Bug Fixes

* **clk-10:** read no task key from bot or release branches ([1903959](https://github.com/blastin-dev/clocktopus/commit/1903959e3510f08390ee74d16ac43d2656183557))
* **clk-10:** read no task key from bot or release branches ([01d667b](https://github.com/blastin-dev/clocktopus/commit/01d667b892d551172055ef31cd019e24eea7d639))
* **clk-22:** send git remotes without their credentials ([91b8f27](https://github.com/blastin-dev/clocktopus/commit/91b8f27e1bf2020e4c92cab83e861a6727f8afb9))
* **clk-6:** announce only the CLI version npm actually has ([402682a](https://github.com/blastin-dev/clocktopus/commit/402682acaaf16975f033e71393e6b040a141f219))
* **clk-7:** reject non-ISO timestamps in the CLI contract ([6cf32fd](https://github.com/blastin-dev/clocktopus/commit/6cf32fd5ba2154222cd41e1ff3ea4d7cf0da9d40))
* **clk-7:** reject non-ISO timestamps in the CLI contract ([757f706](https://github.com/blastin-dev/clocktopus/commit/757f7068a0d0951ccf38a5c1fb759c22b358e744))
