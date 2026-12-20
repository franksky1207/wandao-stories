import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const commit = 'fac9f318d6e4b0206cc7d51cdea7377ae087019a';
const paths = {
  plan: '遊戲玩法構想.md',
  layout: '故事系統規劃｜關卡類型、互動玩法與數量配置.md',
  abilities: '學院能力規模研究.md',
  training: '研習數值系統研究.md',
  identifiers: 'docs/14-資料結構與編碼規範.md',
  academies: 'world/academies/academy-index.json',
  permutationIndex: 'stories/routes/academy-permutation.json',
  routeIndex: 'stories/routes/story-routes.json',
  storyIndex: 'stories/story-index.json',
};
const git = (...args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8' }).trimEnd();

export function loadSource() {
  const source = Object.fromEntries(Object.entries(paths).map(([key, path]) => [key, git('show', `${commit}:${path}`)]));
  const blobs = Object.fromEntries(Object.values(paths).map(path => [path, git('rev-parse', `${commit}:${path}`)]));
  for (const key of ['permutationIndex', 'routeIndex', 'storyIndex']) {
    assert.deepEqual(JSON.parse(source[key]).items, [], '正式索引狀態改變，須重新選定來源');
  }
  const { academies } = JSON.parse(source.academies);
  assert.equal(academies.length, 40);
  const names = new Map(academies.map(({ number, name }) => [name.replace(/學院$/, ''), number]));
  const routeSection = source.plan.split('### 故事排序（已定案）')[1].split('\n### ')[0];
  const steps = routeSection.match(/固定質數步長(\d+)、(\d+)、(\d+)/).slice(1).map(Number);
  assert.deepEqual(steps, [3, 7, 11]);
  const rows = [...routeSection.matchAll(/^\| (\d+)–(\d+) \| (.+?) \|$/gm)];
  assert.deepEqual(rows.map(([, start, end]) => [+start, +end]), [[1,10],[11,20],[21,30],[31,40]]);
  const permutation = rows.flatMap(([, , , names]) => names.split('、').map(name => name.trim())).map(name => names.get(name));
  assert.equal(permutation.length, 40);
  assert.equal(new Set(permutation).size, 40);
  assert(!permutation.includes(undefined));
  const abilityRows = [...source.abilities.matchAll(/^\| (\d\d) \| (.*?) \| (.*?) \| (.*?) \| (.*?) \|$/gm)];
  assert.equal(abilityRows.length, 40);
  const nonCombat = new Map([...source.training.matchAll(/^\| (\d\d)N \| (.*?) \| (.*?) \|/gm)]
    .map(([, academy, name, ability]) => [academy, { name, ability }]));
  assert.equal(nonCombat.size, 16);
  const routes = [];
  for (const [, academy, name, ...abilities] of abilityRows) {
    assert.equal(names.get(name), academy);
    for (const [slot, value] of abilities.entries()) {
      const suffix = 'ABD'[slot];
      const official = value.match(/^(\d\d[ABD]) /)?.[1];
      assert(official === academy + suffix || (!official && slot === 1 && value.endsWith('（非戰鬥技）')));
      const non = nonCombat.get(academy);
      if (!official) assert.deepEqual(non, { name, ability: value.replace(/（非戰鬥技）$/, '') });
      const origin = permutation.indexOf(academy);
      const visits = Array.from({length: 40}, (_, offset) => permutation[(origin + offset * steps[slot]) % 40]);
      assert.equal(visits[0], academy);
      assert.equal(new Set(visits).size, 40);
      routes.push({ storyId: `route-${academy}-${slot + 1}`, academy, abilityId: official ?? `${academy}N`, visits });
    }
  }
  assert.equal(new Set(routes.map(route => route.storyId)).size, 120);
  assert.equal(new Set(routes.map(route => route.abilityId)).size, 120);
  for (const academy of permutation) {
    assert.equal(routes.filter(route => route.academy === academy).length, 3);
    for (let index = 0; index < 40; index++) {
      assert.equal(routes.filter(route => route.visits[index] === academy).length, 3);
    }
  }
  return { basis: {
    commit, paths, blobs, steps, permutation,
    academyIdStatus: '正式鎖定的學院編號，非玩家資料格式',
    storyIdStatus: '僅作研究用，按正式院號與固定席次識別；正式索引無任何故事 ID，編碼規範的 S001～S240 是未分配範例',
    abilityIdStatus: '主動技與道具採能力規模研究正式代碼；16 非戰鬥技按院與名稱對照研習定案規格的 N 代碼',
    orderStatus: '直接取正式玩法文件的學院排列及步長，並未重排參訪；研究結果不寫入正式索引',
    layoutStatus: '最新階段規劃的10問答優先於舊8問答，僅作用於關卡類型，非參訪順序',
  }, routes };
}
