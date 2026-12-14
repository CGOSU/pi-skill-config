import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = file => readFileSync(join(root, file), 'utf8')
const projects = {
  go: ['go.mod', 'module example.org/demo\n\ngo 1.22\n'],
  'ts-js': ['package.json', '{"name":"demo","dependencies":{"typescript":"5.8.3"}}'],
  rust: ['Cargo.toml', '[package]\nname = "demo"\nversion = "0.1.0"\n'],
}
const name = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const fields = ['id', 'kind', 'source', 'language', 'dependency', 'names', 'required']

// Catch authoring mistakes here; DevFlow owns exact source and alias semantics.
function indexResources(text) {
  const data = JSON.parse(text)
  assert(data?.version === 1 && Object.keys(data).length === 2 && Array.isArray(data.resources)
    && data.resources.length <= 256 && Buffer.byteLength(text) <= 256 * 1024, '需要 v1 resources 数组，最多 256 项、256 KiB')
  const byId = new Map()
  const entries = new Map()
  for (const [index, item] of data.resources.entries()) {
    const at = `第 ${index + 1} 项 (${item?.id ?? '?'})`
    const { id, kind, source, language, dependency, names, required } = item ?? {}
    assert(typeof id === 'string' && name.test(id) && id.length <= 64, `${at} id 无效`)
    assert(!byId.has(id), `${at} 重复 ID`)
    assert(Object.keys(item).every(key => fields.includes(key)), `${at} 未知字段`)
    assert(['skill', 'extension'].includes(kind), `${at} kind 无效`)
    assert(typeof source === 'string' && source.length <= 512 && !source.includes('..')
      && /^(?:git:github\.com\/[\w-]+\/[\w.-]+(?:@[\w./-]+)?|npm:(?:@[\w.-]+\/)?[\w.-]+(?:@[\w.+-]+)?)$/.test(source), `${at} source 无效`)
    assert(language === undefined || typeof language === 'string' && Object.hasOwn(projects, language), `${at} language 无效`)
    assert(dependency === undefined || language && typeof dependency === 'string' && /^@?[\w.-]+(?:\/[\w.-]+)*$/.test(dependency), `${at} dependency 无效`)
    assert(required === undefined || typeof required === 'boolean', `${at} required 无效`)
    if (kind === 'skill' || names !== undefined) {
      assert(Array.isArray(names) && names.length && names.length <= 128 && new Set(names).size === names.length
        && names.every(n => typeof n === 'string' && n.length <= 64 && /^[a-z0-9]+(?:-[a-z0-9]+)*(?:-?\*)?$/.test(n)), `${at} names 无效或重复`)
    }
    const key = JSON.stringify([kind, source, language, dependency, names?.slice().sort()])
    assert(!entries.has(key), `${at} 与 ${entries.get(key)} 重复`)
    entries.set(key, id)
    byId.set(id, item)
  }
  return byId
}

function checkDocs(resources) {
  const files = ['README.md', 'SKILL.md', ...readdirSync(join(root, 'references')).filter(f => f.endsWith('.md')).map(f => `references/${f}`)]
  const docs = new Map(files.map(file => [resolve(root, file), read(file).replace(/^```[^\n]*\n[\s\S]*?^```/gm, '')]))
  for (const file of files) {
    const body = docs.get(resolve(root, file))
    for (const [, href] of body.replace(/`[^`\n]*`/g, '').matchAll(/\[[^\]\n]*\]\(([^)]+)\)/g)) {
      if (/^https?:\/\//.test(href)) continue
      const [path, anchor] = decodeURIComponent(href).split('#')
      const target = path ? resolve(root, dirname(file), path) : resolve(root, file)
      const error = `${file} 断链: ${href}`
      assert(docs.has(target) || target === resolve(root, 'references/catalog.json'), error)
      if (anchor) {
        const headings = docs.get(target)?.matchAll(/^#+ (.+)$/gm) ?? []
        assert([...headings].some(([, title]) => title.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/ /g, '-') === anchor), error)
      }
    }
  }
  for (const [, id, companion] of read('references/global.md').matchAll(/^\| `([^`]+)` \|[^|]+\| (.+?) \|$/gm)) {
    const entry = resources.get(id)
    assert(entry?.kind === 'extension' && !entry.language, `global.md 通用扩展无效: ${id}`)
    for (const [, skill] of companion.matchAll(/`([^`]+)`/g))
      assert(entry.names?.includes(skill), `global.md ${id} 配套 Skill 无效: ${skill}`)
  }
  const defaults = new Map()
  for (const language of Object.keys(projects)) {
    const file = `references/${language}.md`
    const rows = read(file).split('\n').filter(line => line.startsWith('默认 Skill'))
    const match = /^默认 Skill（\[([^\]]+)\]\(catalog\.json\)）：`([^`]+(?:`、`[^`]+)*)`。$/.exec(rows[0])
    assert(rows.length === 1 && match, `${file} 需要一行默认 Skill 声明`)
    const [, id, list] = match
    const entry = resources.get(id)
    assert(entry?.kind === 'skill' && entry.language === language && !entry.dependency, `${file} 默认资源无效: ${id}`)
    for (const skill of list.split('`、`')) {
      assert(name.test(skill) && entry.names.some(n => n.endsWith('*') ? skill.startsWith(n.slice(0, -1)) : n === skill), `${file} ${id} 未匹配 ${skill}`)
    }
    defaults.set(language, id)
  }
  return defaults
}

async function checkMiseExample(findProjectTasks) {
  const blocks = [...read('references/mise.md').matchAll(/^```toml\r?\n([\s\S]*?)^```/gm)]
  assert.equal(blocks.length, 2, 'references/mise.md 需要根配置和独立任务两个 TOML 示例')
  const cwd = mkdtempSync(join(tmpdir(), 'skill-config-mise-'))
  try {
    mkdirSync(join(cwd, 'scripts/mise'), { recursive: true })
    writeFileSync(join(cwd, 'mise.toml'), blocks[0][1])
    writeFileSync(join(cwd, 'scripts/mise/tasks.toml'), blocks[1][1])
    const found = await findProjectTasks(cwd)
    assert(found?.hidden, 'DevFlow 未识别 references/mise.md 示例的任务可见性')
    assert.deepEqual(found.names.filter(name => !found.hidden.includes(name)).sort(), ['build', 'dev'], 'references/mise.md 日常任务不匹配')
    assert.deepEqual(found.hidden.toSorted(), ['check', 'check:changed', 'fix', 'fmt', 'lint', 'test'], 'references/mise.md 隐藏检查任务不匹配')
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
}

async function checkDevflow(dir, text, defaults) {
  const load = file => import(pathToFileURL(resolve(dir, 'src', file)).href)
  const { parseCatalog, matchCatalog } = await load('skill-catalog.ts')
  const { detectSkillProject } = await load('skill-project.ts')
  const { findProjectTasks } = await load('project-tasks.ts')
  await checkMiseExample(findProjectTasks)
  const catalog = parseCatalog(text)
  const guide = await detectSkillProject(root)
  assert.deepEqual(guide.targets, [], '指南包不应识别为语言工程')
  assert(!matchCatalog(catalog, guide.targets).some(item => item.language))
  for (const [language, [file, content]] of Object.entries(projects)) {
    const cwd = mkdtempSync(join(tmpdir(), 'skill-config-'))
    try {
      writeFileSync(join(cwd, file), content)
      const { targets } = await detectSkillProject(cwd)
      assert.deepEqual(targets.map(t => t.language), [language])
      const matches = matchCatalog(catalog, targets).filter(item => item.language)
      assert(matches.some(item => item.id === defaults.get(language)) && matches.every(item => item.language === language), `${language} 匹配错误`)
    } finally {
      rmSync(cwd, { recursive: true, force: true })
    }
  }
}

try {
  const args = process.argv.slice(2)
  assert(!args.length || args.length === 2 && args[0] === '--devflow' && args[1].trim(), '用法: node scripts/check.mjs [--devflow 可信源码目录]')
  const text = read('references/catalog.json')
  const resources = indexResources(text)
  const defaults = checkDocs(resources)
  console.log(`本地清单与文档通过：${resources.size} 项资源，${defaults.size} 个语言入口`)
  if (args.length) {
    await checkDevflow(args[1], text, defaults)
    console.log('DevFlow v1、指南包、三个语言项目和 mise 任务示例匹配通过')
  } else {
    console.log('未执行 DevFlow 消费端检查（需显式指定 --devflow）')
  }
} catch (error) {
  console.error(`清单或契约检查失败：${error.message}`)
  process.exitCode = 1
}
