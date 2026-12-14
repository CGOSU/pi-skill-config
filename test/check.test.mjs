import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'guide-check-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  for (const file of ['scripts/check.mjs', 'README.md', 'SKILL.md', 'references'])
    cpSync(new URL(`../${file}`, import.meta.url), join(dir, file), { recursive: true })
  return {
    edit(file, change) {
      const path = join(dir, file)
      writeFileSync(path, change(readFileSync(path, 'utf8')))
    },
    run(error) {
      const result = spawnSync(process.execPath, [join(dir, 'scripts/check.mjs')], { cwd: tmpdir(), encoding: 'utf8' })
      assert.equal(result.status, error ? 1 : 0, result.stderr)
      if (error) assert.match(result.stderr, error)
      else assert.match(result.stdout, /未执行 DevFlow/)
    },
  }
}

for (const [label, mutate, error] of [
  ['重复 ID', data => data.resources.push(data.resources[0]), /第 \d+ 项.*重复 ID/],
  ['重复资源', data => data.resources.push({ ...data.resources[0], id: 'duplicate' }), /duplicate.*重复/],
  ['错误版本', data => { data.version = 2 }, /v1/],
  ['无效来源', data => { data.resources[0].source = '../local' }, /第 1 项.*source/],
  ['同源但不同候选可共存', data => data.resources.push({ ...data.resources[0], id: 'another', kind: 'skill', names: ['another'] })],
]) {
  test(label, t => {
    const check = fixture(t)
    check.edit('references/catalog.json', text => {
      const data = JSON.parse(text)
      mutate(data)
      return JSON.stringify(data)
    })
    check.run(error)
  })
}

for (const [file, from, to, error] of [
  ['references/go.md', '`golang-testing`', '`other`', /go.md.*go-skills.*other/],
  ['references/global.md', '`pi-fff`', '`missing`', /global.md.*missing/],
  ['README.md', '](SKILL.md)', '](gone.md)', /README.md.*gone.md/],
  ['SKILL.md', '](references/project.md)', '](references/missing.md)', /SKILL.md.*missing.md/],
  ['README.md', '`默认 Skill（[资源id](catalog.json)）：`', '[资源id](catalog.json)', /README.md.*catalog.json/],
  ['references/rust.md', '#接入和更新-skill', '#gone', /rust.md.*#gone/],
]) {
  test(`${file} 无效引用 ${to}`, t => {
    const check = fixture(t)
    check.edit(file, text => text.replace(from, to))
    check.run(error)
  })
}
