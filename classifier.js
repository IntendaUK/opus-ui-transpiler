#!/usr/bin/env node

/**
 * classify.js
 * - Reads app.json in the current folder
 * - Traverses objects under `dashboard` (never traversing into a `traits` array)
 * - Identifies components (per the rules)
 * - Classifies base type and children (per the scenarios/rules)
 * - Exports:
 *    - resolved.json: [{ path, type, basePath?, children }]
 *    - unclassified.json: [{ path, component: <component with resolved trait defs if present> }]
 * - Logs counts and % resolved
 */

const fs = require('fs');
const path = require('path');

const APP_PATH = path.resolve(process.cwd(), 'app.json');
if (!fs.existsSync(APP_PATH)) {
	console.error(`Could not find app.json at ${APP_PATH}`);
	process.exit(1);
}

const app = JSON.parse(fs.readFileSync(APP_PATH, 'utf8'));
const dashboard = app && app.dashboard;
if (!dashboard || typeof dashboard !== 'object') {
	console.error('app.json must contain a top-level "dashboard" object.');
	process.exit(1);
}

// ---------- Helpers ----------

const BAD_TYPE_CHARS = ['%', '{', '('];

const isPlainObject = v => v && typeof v === 'object' && !Array.isArray(v);

// Get a value from the root `app.dashboard` by a slash path,
// appending ".json" to the last segment as per spec.
function getTraitDefByPathString (traitPath) {
	if (typeof traitPath !== 'string' || !traitPath.trim()) return undefined;

	const parts = traitPath.split('/').filter(Boolean);
	if (parts.length === 0) return undefined;

	const last = parts.pop();
	const lastWithJson = `${last}.json`;
	const fullParts = [...parts, lastWithJson];

	// Navigate from dashboard
	let node = dashboard;
	for (const seg of fullParts) {
		if (!isPlainObject(node) || !(seg in node)) return undefined;
		node = node[seg];
	}

	return node;
}

// Narrow helper to test if ANY trait (recursively) has type or wgts at root
function traitChainHasTypeOrWgts (traitObj, seen = new Set()) {
	if (!isPlainObject(traitObj)) return false;
	const nodeId = traitObj; // object identity as key
	if (seen.has(nodeId)) return false;
	seen.add(nodeId);

	if (traitObj.type || (Array.isArray(traitObj.wgts) && traitObj.wgts.length > 0))
		return true;

	// Recurse into its own trait defs (root-level only)
	const traits = traitObj.traits;
	if (Array.isArray(traits)) {
		for (const t of traits) {
			let def = null;
			if (typeof t === 'string')
				def = getTraitDefByPathString(t);
			else if (isPlainObject(t) && t.trait)
				def = t.def ?? getTraitDefByPathString(t.trait);

			if (def && traitChainHasTypeOrWgts(def, seen)) return true;
		}
	}

	return false;
}

// Determine if an object is a FUNCTIONAL TRAIT per both scenarios
function isFunctionalTrait (obj) {
	if (!isPlainObject(obj)) return false;
	const hasAcceptPrps = Object.prototype.hasOwnProperty.call(obj, 'acceptPrps');
	const hasPrps = Object.prototype.hasOwnProperty.call(obj, 'prps');
	const hasType = Object.prototype.hasOwnProperty.call(obj, 'type');
	const hasWgts = Array.isArray(obj.wgts);

	if (!(hasAcceptPrps && hasPrps)) return false;

	// Scenario A: acceptPrps + prps, but no type, no wgts
	if (!hasType && !hasWgts && !Array.isArray(obj.traits))
		return true;

	// Scenario B: acceptPrps + prps + traits present, and NONE of its traits (recursively) have type or wgts
	if (Array.isArray(obj.traits)) {
		// Build a pseudo "trait root" that matches the def shape (root-level)
		const tmp = { traits: obj.traits };
		const anyTypeOrWgts = traitChainHasTypeOrWgts(tmp);
		if (!anyTypeOrWgts) return true;
	}

	return false;
}

// Determine if current object position is one of the "script action" spots
function isScriptActionPosition (ctx) {
	const { parentKey, grandparentKey, parentIsArray, parent } = ctx;

	// Immediate parent array under specific keys
	if (parentKey === 'actions' && Array.isArray(parent)) return true;
	if (parentKey === 'chain' && Array.isArray(parent)) return true;
	if (parentKey === 'morphActions' && Array.isArray(parent)) return true;

	// traitArray with parent value an array
	if (parentKey === 'traitArray' && Array.isArray(parent)) return true;

	// grandparent 'branch' and parent key any string/integer (parent is object; value is array of actions)
	if (grandparentKey === 'branch' && (typeof parentKey === 'string' || typeof parentKey === 'number'))
		return true;

	// immediate parent key true/false
	if (parentKey === 'true' || parentKey === 'false') return true;

	// immediate parent key is 'reduction'
	if (parentKey === 'reduction') return true;

	return false;
}

// Is trait prop spec? Immediate parent key is acceptPrps
function isTraitPropSpec (ctx) {
	return ctx.parentKey === 'acceptPrps';
}

// Is function arg spec? Immediate parent key is acceptArgs
function isFunctionArgSpec (ctx) {
	return ctx.parentKey === 'acceptArgs';
}

// Component test per spec (before exclusions based on context)
function hasComponentishKeys (o) {
	return (
		'type' in o ||
    'scope' in o ||
    'relId' in o ||
    'acceptPrps' in o ||
    'trait' in o ||
    'traits' in o
	);
}

// Traits must be an array (and >0) if present
function traitsArrayOk (o) {
	if (!('traits' in o)) return true; // not present is fine

	return Array.isArray(o.traits) && o.traits.length > 0;
}

// Grid column config exclusion: has a `key` property
function hasGridColumnKey (o) {
	return Object.prototype.hasOwnProperty.call(o, 'key');
}

// If component uses shorthand { trait, traitPrps }, normalize to traits: [{trait, traitPrps}]
function normalizeTraitShorthand (o) {
	if (o && isPlainObject(o) && o.trait && !o.traits) {
		const t = { trait: o.trait };
		if (o.traitPrps) t.traitPrps = o.traitPrps;
		o.traits = [t];
	}

	return o;
}

// Resolve traits array entries to include their `def` inline (for export or classification).
// Return { resolvedEntries, anyMissing }
function resolveTraitsArrayEntries (traits) {
	const entries = [];
	let anyMissing = false;

	for (const item of traits) {
		if (typeof item === 'string') {
			const def = getTraitDefByPathString(item);
			if (!def) {
				anyMissing = true; continue;
			}
			entries.push({
				trait: item,
				def
			});
		} else if (isPlainObject(item) && item.trait) {
			const def = item.def ?? getTraitDefByPathString(item.trait);
			if (!def) {
				anyMissing = true; continue;
			}
			const { trait, traitPrps, ...rest } = item;
			entries.push({
				trait,
				traitPrps,
				def,
				...rest
			});
		} else {
			// Unknown shape -> skip/mark missing
			anyMissing = true;
		}
	}

	return {
		resolvedEntries: entries,
		anyMissing
	};
}

// Recursively search trait chain for first type and first wgts (root-level in defs)
function findTypeAndChildrenViaTraits (traitsDefs) {
	let foundType;
	let foundWgts;
	let basePath; // path string of the trait that supplied the type (first time we find one)

	const seen = new Set();

	function dive (def, providerPath) {
		if (!isPlainObject(def)) return;
		if (seen.has(def)) return;
		seen.add(def);

		if (!foundType && def.type) {
			foundType = def.type;
			basePath = providerPath || basePath;
		}
		if (!foundWgts && Array.isArray(def.wgts))
			foundWgts = def.wgts;

		if (Array.isArray(def.traits)) {
			// Recurse into trait defs in order
			for (const t of def.traits) {
				let def2 = null;
				let pathStr = null;
				if (typeof t === 'string') {
					pathStr = t;
					def2 = getTraitDefByPathString(t);
				} else if (isPlainObject(t) && t.trait) {
					pathStr = t.trait;
					def2 = t.def ?? getTraitDefByPathString(t.trait);
				}
				if (def2) {
					dive(def2, pathStr);
					if (foundType && foundWgts) return; // early out if both found
				}
			}
		}
	}

	for (const { trait, def } of traitsDefs) {
		dive(def, trait);
		if (foundType && foundWgts) break;
	}

	return {
		type: foundType,
		wgts: foundWgts,
		basePath
	};
}

function containsBadTypeChars (typeStr) {
	if (typeof typeStr !== 'string') return false;

	return BAD_TYPE_CHARS.some(ch => typeStr.includes(ch));
}

// ---------- Component detection ----------

function isComponent (obj, ctx) {
	if (!isPlainObject(obj)) return false;

	// quick presence check
	if (!hasComponentishKeys(obj)) return false;

	// traits array rule
	if (!traitsArrayOk(obj)) return false;

	// grid column exclusion
	if (hasGridColumnKey(obj)) return false;

	// context-based exclusions
	if (isTraitPropSpec(ctx)) return false;
	if (isFunctionArgSpec(ctx)) return false;
	if (isScriptActionPosition(ctx)) return false;

	// functional trait exclusion
	if (isFunctionalTrait(obj)) return false;

	return true;
}

// ---------- Traversal ----------

const resolvedOut = [];
const unclassifiedOut = [];

// For updating stats
let totalComponents = 0;
let resolvedComponents = 0;

function cloneForExport (o) {
	// Shallow clone is fine; we don't mutate nested trait defs here
	return JSON.parse(JSON.stringify(o));
}

function classifyComponent (component, compPath) {
	// Expand shorthand
	normalizeTraitShorthand(component);

	// If any trait path fails to resolve, we won't attempt classification,
	// but we will still export to unclassified with the resolvable trait defs.
	let traitsForWork = [];
	let traitsResolved = false;
	let traitResolveMissing = false;

	if (Array.isArray(component.traits) && component.traits.length > 0) {
		const { resolvedEntries, anyMissing } = resolveTraitsArrayEntries(component.traits);
		traitsForWork = resolvedEntries;
		traitResolveMissing = anyMissing;
		traitsResolved = true;
	}

	// Base type / children rules
	let baseType = component.type;
	let baseWgts = Array.isArray(component.wgts) ? component.wgts : undefined;
	let basePath;

	if (!baseType || !baseWgts) {
		if (traitsForWork.length > 0) {
			const via = findTypeAndChildrenViaTraits(traitsForWork);
			if (!baseType && via.type) {
				baseType = via.type;
				basePath = via.basePath;
			}
			if (!baseWgts && via.wgts)
				baseWgts = via.wgts;
		}
	}

	// If type has bad characters, force unclassified
	if (baseType && containsBadTypeChars(baseType)) {
		// Export to unclassified (with resolved trait defs if we have them)
		const compExport = cloneForExport(component);
		if (traitsResolved && traitsForWork.length > 0)
			compExport.traits = traitsForWork.map(t => ({ ...t })); // each has {trait, def, ...}

		unclassifiedOut.push({
			path: compPath,
			component: compExport
		});

		return false;
	}

	// If any trait failed to resolve, we skip classification attempt but still export unclassified
	if (traitResolveMissing) {
		const compExport = cloneForExport(component);
		// keep only the resolvable traits with defs
		if (traitsResolved)
			compExport.traits = traitsForWork.map(t => ({ ...t }));

		unclassifiedOut.push({
			path: compPath,
			component: compExport
		});

		return false;
	}

	// Classified if we know type (children optional)
	if (baseType) {
		resolvedOut.push({
			path: compPath,
			type: baseType,
			...(basePath ? { basePath } : {}),
			children: Array.isArray(baseWgts) ? baseWgts.length : 0
		});

		return true;
	}

	// If no type but we have traits, and we didn't find a type via trait chain -> unclassified
	const compExport = cloneForExport(component);
	if (traitsResolved && traitsForWork.length > 0)
		compExport.traits = traitsForWork.map(t => ({ ...t }));

	unclassifiedOut.push({
		path: compPath,
		component: compExport
	});

	return false;
}

function traverse (node, ctx) {
	if (!isPlainObject(node) && !Array.isArray(node)) return;

	if (isPlainObject(node)) {
		// Consider node as potential component
		if (isComponent(node, ctx)) {
			totalComponents += 1;
			const ok = classifyComponent(node, ctx.path.join('/'));
			if (ok) resolvedComponents += 1;
			// Continue traversal to find nested components (but do not traverse into `traits`)
			// Traverse object keys except 'traits'
			for (const [k, v] of Object.entries(node)) {
				if (k === 'traits') continue; // never traverse into traits per spec
				const childCtx = {
					path: [...ctx.path, k],
					parentKey: k,
					grandparentKey: ctx.parentKey,
					parentIsArray: Array.isArray(node),
					parent: node[k]
				};
				traverse(v, childCtx);
			}

			return;
		}

		// Not a component (or excluded) — just traverse children, skipping 'traits'
		for (const [k, v] of Object.entries(node)) {
			if (k === 'traits') continue;
			const childCtx = {
				path: [...ctx.path, k],
				parentKey: k,
				grandparentKey: ctx.parentKey,
				parentIsArray: Array.isArray(node),
				parent: node[k]
			};
			traverse(v, childCtx);
		}

		return;
	}

	if (Array.isArray(node)) {
		for (let i = 0; i < node.length; i++) {
			const v = node[i];
			const childCtx = {
				path: [...ctx.path, String(i)],
				parentKey: ctx.parentKey, // index is not used as "parentKey" for exclusion rules; we retain structural keys in parentKey above
				grandparentKey: ctx.grandparentKey,
				parentIsArray: true,
				parent: node
			};
			traverse(v, childCtx);
		}
	}
}

// ---------- Run ----------

traverse(dashboard, {
	path: ['dashboard'],
	parentKey: 'dashboard',
	grandparentKey: null,
	parentIsArray: false,
	parent: dashboard
});

// Write outputs
const RESOLVED_PATH = path.resolve(process.cwd(), 'resolved.json');
const UNCLASSIFIED_PATH = path.resolve(process.cwd(), 'unclassified.json');

fs.writeFileSync(RESOLVED_PATH, JSON.stringify(resolvedOut, null, 2), 'utf8');
fs.writeFileSync(UNCLASSIFIED_PATH, JSON.stringify(unclassifiedOut, null, 2), 'utf8');

// Stats
const unresolved = totalComponents - resolvedComponents;
const pct = totalComponents > 0 ? ((resolvedComponents / totalComponents) * 100).toFixed(2) : '0.00';

console.log(`Resolved: ${resolvedComponents}`);
console.log(`Unresolved: ${unresolved}`);
console.log(`Total components: ${totalComponents}`);
console.log(`% Resolved: ${pct}%`);
