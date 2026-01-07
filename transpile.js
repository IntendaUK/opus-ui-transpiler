#!/usr/bin/env node
/*
  Opus-UI JSON → JSX Transpiler (components + traits)
  -------------------------------------------------
  - Traits transpile the same as components.
  - Correctly resolve the type to render when the node has no `type`.
  - When a trait is used as the base render type, remove it from the traits array.
  - Preserve that trait's traitPrps as a direct prop on the rendered component.
*/

const fs = require('fs/promises');
const path = require('path');

const isObject = v => v && typeof v === 'object' && !Array.isArray(v);
const toPascal = s => String(s).replace(/(^|[^a-zA-Z0-9]+)([a-zA-Z0-9])/g, (_, __, c) => c.toUpperCase()).replace(/[^a-zA-Z0-9]/g, '');
const ensureDir = async p => fs.mkdir(p, { recursive: true });
const writeFileSafe = async (file, contents) => {
	await ensureDir(path.dirname(file)); await fs.writeFile(file, contents, 'utf8');
};
const jsonLikeString = obj => JSON.stringify(obj);

const traitStringify = (obj, depth = 0, isTrait = false, acceptPrps = null) => {
	if (typeof obj === 'string') {
		// Handle %var% template literals
		if (obj.includes('%')) {
			const repl = obj.replace(/%([^%]+)%/g, '${$1}');
			return '`' + repl + '`';
		}

		// Handle $var$ direct variable references in traits
		const varMatch = obj.match(/^\$([^$]+)\$$/);
		if (varMatch && isTrait && acceptPrps && acceptPrps[varMatch[1]]) {
			return varMatch[1]; // Return variable name directly
		}

		return JSON.stringify(obj);
	} else if (Array.isArray(obj)) {
		if (obj.length === 0) return '[]';
		const items = obj.map(item => traitStringify(item, depth + 1, isTrait, acceptPrps));
		return '[' + items.join(',') + ']';
	} else if (obj && typeof obj === 'object') {
		const spreads = [];
		const pairs = [];
		for (const [k, v] of Object.entries(obj)) {
			if (k.startsWith('spread-') && typeof v === 'string') {
				const match = v.match(/^\$(.+)\$$/);
				if (match) {
					spreads.push(`...${match[1]}`);
				}
			} else {
				pairs.push(JSON.stringify(k) + ':' + traitStringify(v, depth + 1, isTrait, acceptPrps));
			}
		}
		if (pairs.length === 0 && spreads.length === 0) return '{}';
		return '{' + [...pairs, ...spreads].join(',') + '}';
	}
	return String(obj);
};

// -------------------------------
// Condition evaluation helpers
// -------------------------------
const generateConditionExpression = (condition, indent = 0) => {
	const pad = ' '.repeat(indent);
	if (!condition || !condition.operator) return null;

	const { operator, value, compareValue } = condition;

	// Helper to process values - convert $var$ to var and %var% to string literals
	const processValue = (val) => {
		if (typeof val === 'string') {
			// Handle $string$ format
			if (val.match(/^\$([^$]+)\$$/)) {
				const varName = val.match(/^\$([^$]+)\$$/)[1];
				return varName;
			}
			// Handle %string% format - convert to template literal
			if (val.includes('%')) {
				const repl = val.replace(/%([^%]+)%/g, '${$1}');
				return '`' + repl + '`';
			}
			// Regular string
			return JSON.stringify(val);
		}
		return JSON.stringify(val);
	};

	let conditionStr = '';

	switch (operator) {
		case 'isTruthy':
			conditionStr = `!!${processValue(value)}`;
			break;
		case 'isFalsy':
			conditionStr = `!${processValue(value)}`;
			break;
		case 'isEqual':
			conditionStr = `${processValue(value)} === ${processValue(compareValue)}`;
			break;
		case 'isNotEqual':
			conditionStr = `${processValue(value)} !== ${processValue(compareValue)}`;
			break;
		case 'isEqualCase':
			conditionStr = `${processValue(value)} === ${processValue(compareValue)}`;
			break;
		case 'isGreaterThan':
			conditionStr = `${processValue(value)} > ${processValue(compareValue)}`;
			break;
		case 'isGreaterEqualThan':
			conditionStr = `${processValue(value)} >= ${processValue(compareValue)}`;
			break;
		case 'isLessThan':
			conditionStr = `${processValue(value)} < ${processValue(compareValue)}`;
			break;
		case 'isLessEqualThan':
			conditionStr = `${processValue(value)} <= ${processValue(compareValue)}`;
			break;
		case 'isBetween':
			conditionStr = `(() => { const [b1, b2] = ${processValue(compareValue)}.split('-').map(rangeValue => parseFloat(rangeValue)); const parsedInput = parseFloat(${processValue(value)}); return b1 < parsedInput && b2 > parsedInput; })()`;
			break;
		case 'isBetweenInclusive':
			conditionStr = `(() => { const [b1, b2] = ${processValue(compareValue)}.split('-').map(rangeValue => parseFloat(rangeValue)); const parsedInput = parseFloat(${processValue(value)}); return b1 <= parsedInput && b2 >= parsedInput; })()`;
			break;
		case 'doesContain':
			conditionStr = `${processValue(value)}.toLowerCase().includes(${processValue(compareValue)}.toLowerCase())`;
			break;
		case 'doesNotContain':
			conditionStr = `!${processValue(value)}.toLowerCase().includes(${processValue(compareValue)}.toLowerCase())`;
			break;
		case 'containedIn':
			conditionStr = `${processValue(compareValue)}.toLowerCase().includes(${processValue(value)}.toLowerCase())`;
			break;
		case 'notContainedIn':
			conditionStr = `!${processValue(compareValue)}.toLowerCase().includes(${processValue(value)}.toLowerCase())`;
			break;
		case 'doesContainCase':
			conditionStr = `${processValue(value)}.includes(${processValue(compareValue)})`;
			break;
		case 'doesNotContainCase':
			conditionStr = `!${processValue(value)}.includes(${processValue(compareValue)})`;
			break;
		case 'containedInCase':
			conditionStr = `${processValue(compareValue)}.includes(${processValue(value)})`;
			break;
		case 'notContainedInCase':
			conditionStr = `!${processValue(compareValue)}.includes(${processValue(value)})`;
			break;
		case 'isValidDateString':
			conditionStr = `(() => { const dateObject = new Date(${processValue(value)}); return !isNaN(dateObject.getTime()); })()`;
			break;
		case 'isNotValidDateString':
			conditionStr = `(() => { const dateObject = new Date(${processValue(value)}); return isNaN(dateObject.getTime()); })()`;
			break;
		case 'isValidAgainstRegex':
			conditionStr = `new RegExp(${processValue(compareValue)}).test(${processValue(value)})`;
			break;
		case 'isNotValidAgainstRegex':
			conditionStr = `!new RegExp(${processValue(compareValue)}).test(${processValue(value)})`;
			break;
		default:
			console.warn(`Unknown condition operator: ${operator}`);
			return null;
	}

	return conditionStr;
};

// -------------------------------
// Type → package map
// -------------------------------
const pkgMap = {
	'@intenda/opus-ui': new Set(['container', 'containerSimple', 'contextMenuManager', 'dataLoader', 'localStorageManager', 'modal', 'popup', 'scriptRunner', 'systemModal', 'viewport']),
	'@intenda/opus-ui-components': new Set(['audioPlayer', 'audioRecorder', 'button', 'camera', 'canvas', 'checkbox', 'code', 'datePicker', 'divider', 'focusLine', 'html', 'icon', 'image', 'input', 'label', 'markdownLabel', 'notifications', 'progressBar', 'radio', 'repeater', 'resizer', 'slider', 'spinner', 'tab', 'tabContainer', 'timePicker', 'treeview', 'upload', 'url', 'videoPlayer', 'webSocket']),
	'@intenda/opus-ui-grid': new Set(['grid']),
	'@intenda/opus-ui-drag-move': new Set(['containerDnd', 'containerMovable', 'dragger', 'lineDragger', 'mover']),
	'@intenda/opus-ui-code-editor': new Set(['codeEditor']),
	'@intenda/opus-ui-svg': new Set(['svg']),
	'@intenda/opus-ui-repeater-grid': new Set(['repeaterGrid'])
};

const typeToPackage = type => {
	for (const [pkg, set] of Object.entries(pkgMap)) if (set.has(type)) return pkg;

	return null;
};

const pascalToType = {};
for (const pkg of Object.keys(pkgMap))
	for (const t of pkgMap[pkg]) pascalToType[toPascal(t)] = t;

// -------------------------------
// Build file map (BFS)
// -------------------------------
const buildDashboardFileMap = dashboardRootObj => {
	const fileMap = new Map();
	const q = [{
		prefix: '',
		obj: dashboardRootObj
	}];
	while (q.length) {
		const { prefix, obj } = q.shift();
		if (!isObject(obj)) continue;
		for (const [k, v] of Object.entries(obj)) {
			if (k.endsWith('.json')) {
				const rel = prefix ? `${prefix}/${k}` : k;
				fileMap.set(rel, v);
			} else if (isObject(v)) {
				const newPrefix = prefix ? `${prefix}/${k}` : k;
				q.push({
					prefix: newPrefix,
					obj: v
				});
			}
		}
	}

	return fileMap;
};

// Normalize traits shorthand
const normalizeTraits = node => {
	const out = { ...node };
	if (!Array.isArray(out.traits) && (out.trait || out.traitPrps)) {
		out.traits = [ {
			trait: out.trait,
			traitPrps: out.traitPrps || {}
		} ];
		delete out.trait; delete out.traitPrps;
	}

	return out;
};

const traitImportVar = traitPath => `Trait${toPascal(traitPath)}`;
const traitImportPathFrom = (fromRelPath, toTraitPath) => {
	const fromFile = path.join('dashboard', fromRelPath.replace(/\.json$/, '.jsx'));
	const toFile = path.join('dashboard', `${toTraitPath}.jsx`);
	let rel = path.relative(path.dirname(fromFile), toFile).replace(/\\/g, '/');
	if (!rel.startsWith('.')) rel = './' + rel;

	return rel.replace(/\.jsx$/, '');
};

// -------------------------------
// Resolve render type
// -------------------------------
function resolveRenderType (node, fileMap, visited = new Set()) {
	const n = normalizeTraits(node);

	// Check each trait in order until we find one that defines a render type
	if (Array.isArray(n.traits)) {
		for (const trait of n.traits) {
			if (!trait || !trait.trait || visited.has(trait.trait)) continue;

			visited.add(trait.trait);
			const traitNode = fileMap.get(`${trait.trait}.json`);
			if (traitNode) {
				// Recursively check this trait and its hierarchy for a type
				const resolvedTrait = resolveRenderType(traitNode, fileMap, visited);

				// If this trait hierarchy resolves to something other than Label, use the trait as base
				if (resolvedTrait.renderAs !== 'Label') {
					return {
						renderAs: traitImportVar(trait.trait),
						baseTrait: trait.trait,
						baseTraitPrps: trait.traitPrps || {}
					};
				}
			} else {
				// Trait file doesn't exist, use it directly as a component
				return {
					renderAs: traitImportVar(trait.trait),
					baseTrait: trait.trait,
					baseTraitPrps: trait.traitPrps || {}
				};
			}
		}
	}

	if (n.type) {
		return {
			renderAs: toPascal(n.type),
			baseTrait: null,
			baseTraitPrps: null
		};
	}

	return {
		renderAs: 'Label',
		baseTrait: null,
		baseTraitPrps: null
	};
}

// -------------------------------
// JSX Rendering
// -------------------------------
const renderNodeJSX = (node, fileMap, indent = 2, isTrait = false, stringify = jsonLikeString, rootNode = null) => {
	const pad = ' '.repeat(indent);
	const n = normalizeTraits(node);
	const { renderAs, baseTrait, baseTraitPrps } = resolveRenderType(n, fileMap);

	const propsParts = [];
	for (const k of ['id', 'scope', 'relId', 'container']) if (k in n) propsParts.push(`${k}={${stringify(n[k])}}`);

	let prpsStr;
	if (isTrait && indent === 2) {
		const basePrps = 'prps' in n && n.prps ? stringify(n.prps)?.slice(1, -1) : '';
		prpsStr = `prps={{${basePrps ? basePrps + ', ' : ''}...prps}}`;
	} else if ('prps' in n) {
		prpsStr = `prps={${stringify(n.prps)}}`;
	}
	if (prpsStr) propsParts.push(prpsStr);

	if (baseTraitPrps && Object.keys(baseTraitPrps).length > 0) {
		propsParts.push(`traitPrps={${stringify(baseTraitPrps)}}`);
	}

	// Add ...rest as separate props for traits
	if (isTrait && indent === 2) {
		propsParts.push('{...rest}');
	}

	let traitsToRender = Array.isArray(n.traits) ? n.traits.filter(t => t.trait !== baseTrait) : [];
	if (traitsToRender.length > 0) {
		const traitsArr = traitsToRender.map(t => {
			const traitVar = traitImportVar(t.trait);

			return `{ trait: ${traitVar}, traitPrps: ${stringify(t.traitPrps || {})} }`;
		});
		propsParts.push(`traits={[\n${pad}  ${traitsArr.join(`,\n${pad}  `)}\n${pad}]}`);
	}

	const hasChildren = Array.isArray(n.wgts) && n.wgts.length > 0;
	let jsx = `${pad}<${renderAs} ${propsParts.join(' ')}${hasChildren ? '>' : ' />'}`;
	if (hasChildren) {
		jsx += '\n';
		for (const child of n.wgts) {
			// Check if child is a $var$ pattern that should render as Component mda
			if (isTrait && typeof child === 'string') {
				console.log(varMatch);
				const varMatch = child.match(/^\$([^$]+)\$$/);
				if (varMatch && rootNode && rootNode.acceptPrps && rootNode.acceptPrps[varMatch[1]]) {
					jsx += `${' '.repeat(indent + 2)}<Component mda={${varMatch[1]}} />\n`;
					continue;
				}
			}
			// Check if child object has a $var$ pattern in its properties
			if (isTrait && rootNode && rootNode.acceptPrps && typeof child === 'object' && child !== null && !Array.isArray(child)) {
				let hasVarPattern = false;
				for (const [key, value] of Object.entries(child)) {
					if (typeof value === 'string') {
						const varMatch = value.match(/^\$([^$]+)\$$/);
						if (varMatch && rootNode.acceptPrps[varMatch[1]]) {
							hasVarPattern = true;
							break;
						}
					}
				}
				if (hasVarPattern) {
					jsx += `${' '.repeat(indent + 2)}<Component mda={wgts} />\n`;
					continue;
				}
			}
			jsx += `${renderNodeJSX(child, fileMap, indent + 2, isTrait, stringify, rootNode)}\n`;
		}
		jsx += `${pad}</${renderAs}>`;
	}

	// Check if this node has a condition and wrap JSX accordingly
	if (n.condition) {
		const conditionExpr = generateConditionExpression(n.condition, indent);
		if (conditionExpr) {
			// For single-line JSX, wrap in conditional
			if (!hasChildren && !jsx.includes('\n')) {
				jsx = `${pad}{${conditionExpr} && ${jsx.substring(pad.length)}}`;
			} else {
				// For multi-line JSX, wrap in conditional block
				const innerIndent = ' '.repeat(indent + 2);
				jsx = `${pad}{${conditionExpr} && (\n${jsx.replace(new RegExp(`^${pad}`, 'gm'), innerIndent)}\n${pad})}`;
			}
		}
	}

	return jsx;
};

// -------------------------------
// Generate module
// -------------------------------
const generateModule = (relJsonPath, jsonNode, fileMap, unknownTypes) => {
	const deps = new Set();
	const traitDeps = new Set();
	const collect = n => {
		const x = normalizeTraits(n);
		if (x.type) deps.add(x.type);
		if (Array.isArray(x.traits)) for (const tr of x.traits) traitDeps.add(tr.trait);
		if (Array.isArray(x.wgts)) x.wgts.forEach(collect);
	};
	collect(jsonNode);

	const addAllDeps = n => {
		const { renderAs } = resolveRenderType(n, fileMap);
		if (!renderAs.startsWith('Trait')) {
			if (renderAs === 'Label') deps.add('label');
			else {
				const typeFromPascal = pascalToType[renderAs];
				if (typeFromPascal) deps.add(typeFromPascal);
			}
		}
		if (Array.isArray(n.wgts)) n.wgts.forEach(addAllDeps);
	};
	addAllDeps(jsonNode);

	const pkgToNames = new Map();
	for (const t of deps) {
		const pkg = typeToPackage(t);
		if (!pkg) {
			unknownTypes.add(t); continue;
		}
		const name = toPascal(t);
		if (!pkgToNames.has(pkg)) pkgToNames.set(pkg, new Set());
		pkgToNames.get(pkg).add(name);
	}

	const isTrait = !!jsonNode.acceptPrps;

	const lines = [];
	lines.push(`// AUTO-GENERATED from ${relJsonPath}`);
	lines.push('import React from \'react\';');
	lines.push('import { ExternalComponent' + (isTrait ? ', Component' : '') + ' } from \'@intenda/opus-ui\';');
	for (const [pkg, names] of pkgToNames.entries())
		lines.push(`import { ${Array.from(names).sort().join(', ')} } from '${pkg}';`);

	for (const t of Array.from(traitDeps).sort()) {
		const varName = traitImportVar(t);
		const impPath = traitImportPathFrom(relJsonPath, t);
		lines.push(`import ${varName} from '${impPath}';`);
	}
	const jsxBody = renderNodeJSX(jsonNode, fileMap, 2, isTrait, isTrait ? (obj, depth) => traitStringify(obj, depth, isTrait, jsonNode.acceptPrps) : jsonLikeString, jsonNode);

	lines.push('');
	if (isTrait) {
		lines.push(`const Component = ({ prps, traitPrps, ...rest }) => {`);
	} else {
		lines.push(`const Component = ExternalComponent(() => {`);
	}

	// Add traitPrps destructuring for all properties in acceptPrps
	if (isTrait && jsonNode.acceptPrps) {
		const destructuredProps = [];
		for (const [propName, propConfig] of Object.entries(jsonNode.acceptPrps)) {
			if (propConfig.dft !== undefined) {
				destructuredProps.push(`${propName} = ${JSON.stringify(propConfig.dft)}`);
			} else {
				destructuredProps.push(propName);
			}
		}
		if (destructuredProps.length > 0) {
			lines.push(`  const { ${destructuredProps.join(', ')} } = traitPrps;`);
		}
	}

	lines.push('  return (');
	lines.push(jsxBody);
	lines.push('  );');
	if (isTrait) {
		lines.push('};');
	} else {
		lines.push('});');
	}
	lines.push('');
	lines.push('export default Component;');

	return lines.join('\n') + '\n';
};

// -------------------------------
// main.jsx rewrite
// -------------------------------
const rewriteMain = async ({ srcMainPath, startupRelPath, outMainPath }) => {
	let original = '';
	try {
		original = await fs.readFile(srcMainPath, 'utf8');
	} catch {}
	let out = original || '';
	out = out.replace(/import\s*\{[^}]*\}\s*from\s*['"]@intenda\/opus-ui['"]/, 'import Opus, { registerComponentTypes } from \'@intenda/opus-ui\'');
	if (!/createRoot/.test(out)) out = 'import { createRoot } from \'react-dom/client\';\n' + out;
	out = out.replace(/\(async[\s\S]*?\)\(\);/, '');
	const startupImport = `import Startup from './dashboard/${startupRelPath}';`;
	if (!/import Startup/.test(out)) out = startupImport + '\n' + out;
	out += '\nconst root = createRoot(document.getElementById(\'root\'));\nroot.render(<Opus startupComponent={<Startup />} />);\n';
	await writeFileSafe(outMainPath, out);
};

// -------------------------------
// Runner
// -------------------------------
(async function run () {
	const projectRoot = process.cwd();
	const inAppJsonPath = path.join(projectRoot, 'public', 'app.json');
	const inMainPath = path.join(projectRoot, 'src', 'main.jsx');
	const outRoot = path.join(projectRoot, 'transpiled');
	const outSrc = path.join(outRoot, 'src');
	const outDashRoot = path.join(outSrc, 'dashboard');
	const outMainPath = path.join(outSrc, 'main.jsx');
	const outErrors = path.join(outRoot, 'errors');

	const raw = await fs.readFile(inAppJsonPath, 'utf8');
	const appJson = JSON.parse(raw);
	const fileMap = buildDashboardFileMap(appJson.dashboard);
	const indexJson = fileMap.get('index.json');
	const startupKey = indexJson.startup;

	const unknownTypes = new Set();
	for (const [relPath, node] of fileMap.entries()) {
		const code = generateModule(relPath, node, fileMap, unknownTypes);
		const outFile = path.join(outDashRoot, relPath.replace(/\.json$/, '.jsx'));
		await writeFileSafe(outFile, code);
	}
	await rewriteMain({
		srcMainPath: inMainPath,
		startupRelPath: startupKey,
		outMainPath
	});
	const errs = unknownTypes.size ? Array.from(unknownTypes).map(t => `- ${t}`).join('\n') : 'No errors.';
	await writeFileSafe(outErrors, errs + '\n');
	console.log('✔ Transpilation complete.');
})();
