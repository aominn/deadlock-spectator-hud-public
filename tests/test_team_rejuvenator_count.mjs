import fs from 'node:fs';
import assert from 'node:assert/strict';

const css = fs.readFileSync(new URL('../mod-src/debug-override.css', import.meta.url), 'utf8');
const source = fs.readFileSync(new URL('../mod-src/spectator_probe.js', import.meta.url), 'utf8');

function properties(selector) {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const match = new RegExp('^' + escaped + '\\s*\\{([^}]*)\\}', 'm').exec(css);
    assert(match, selector);
    return Object.fromEntries(match[1].split(';').filter(value => value.trim()).map(value => value.trim().split(/:\s*/, 2)));
}

const group = '.spec_mode #RejuvenatorCharges';
const center = properties(group + ' #RejuvenatorTimer');
const friendly = properties(group + ' #RejuvenatorFriendly');
const enemy = properties(group + ' #RejuvenatorEnemy');
const score = properties('.spec_mode .TeamNetworth .TeamScore');
const totals = properties('.spec_mode .TeamNetworth');
const leftWidth = parseInt(friendly.width, 10);
const centerWidth = parseInt(center.width, 10);
const rightWidth = parseInt(enemy.width, 10);

assert.equal(properties(group)['flow-children'], 'none');
assert.equal(parseInt(properties(group).width, 10), leftWidth + centerWidth + rightWidth);
assert.equal(leftWidth, rightWidth);
assert.equal(leftWidth + centerWidth, parseInt(totals.width, 10) - parseInt(score.width, 10));
assert.equal(friendly['horizontal-align'], 'left');
assert.equal(center['horizontal-align'], 'center');
assert.equal(enemy['horizontal-align'], 'right');

const icon = properties(group + ' .rejuvIcon');
const label = properties(group + ' .rejuvTimerLabel');
assert(parseInt(icon.width, 10) <= leftWidth);
assert(Math.abs(parseInt(icon.width, 10) / parseInt(icon.height, 10) - 115 / 65) < 0.05);
assert.equal(label.width, '100%');
assert(parseInt(icon['margin-bottom'], 10) >= parseInt(label['margin-bottom'], 10) + parseInt(label.height, 10) + 2);
for (const panel of [icon, label]) {
    assert.equal(panel.visibility, undefined, 'the game controls when the panel appears');
    assert.equal(panel['background-image'], undefined, 'the game controls the charge-count artwork');
}
assert.doesNotMatch(source, /SpecTeamRejuvenatorCount|teamRejuvenatorCounts|rejuvTimerLabel|rejuvIcon/);
assert.match(source, /var timer=find\('RejuvenatorTimer'\),nativeLabel=find\('MidbossTimerLabel'\)/);

const rift = properties('.spec_mode #SpecRiftMeterAnchor');
const headerRift = properties('.spec_mode .SpecTournamentHeaderActive #SpecRiftMeterAnchor');
const headerCenter = properties('.spec_mode .SpecTournamentHeaderActive .KillsAndAbilityPointsContainer');
const verticalOffset = transform => Number(/^translateY\((\d+)px\)$/.exec(transform)?.[1]);
assert.deepEqual(Object.keys(rift), ['transform']);
assert.deepEqual(Object.keys(headerRift), ['transform']);
assert(verticalOffset(rift.transform) >= parseInt(label.height, 10));
assert.equal(verticalOffset(headerRift.transform), verticalOffset(rift.transform) + verticalOffset(headerCenter.transform));

console.log('PASS: fixed team anchors, separated native icon and time, no replacement or duplicate');
