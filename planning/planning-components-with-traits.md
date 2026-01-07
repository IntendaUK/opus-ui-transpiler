# What to do when a component also has traits defined:

Whenever we find a component (either in the root level of some .json file or at any level of child components (wgts)) that has traits defined we need to do something different.

Such a component can look like this:

```json
{
	"type": "containerSimple",
	"prps": {
		"backgroundColor": "red"
	},
	"traits": [{
		"trait": "path/to/trait",
		"traitPrps": {
			"trait": "props",
			"go": "here"
		}
	}],
	"wgts": []
}
```

It can also look like this:

```json
{
	"type": "containerSimple",
	"prps": {
		"backgroundColor": "red"
	},
	"trait": "path/to/trait",
	"traitPrps": {
		"trait": "props",
		"go": "here"
	},
	"wgts": []
}
```

Child components can also have traits:

```json
{
	"type": "containerSimple",
	"prps": {
		"backgroundColor": "red"
	},
	"wgts": [{
		"type": "label",
		"prps": {},
		"traits": [{
			"trait": "path/to/trait",
			"traitPrps": {
				"trait": "props",
				"go": "here"
			}
		}],
		"wgts": []
	}]
}
```

or:

```json
{
	"type": "containerSimple",
	"prps": {
		"backgroundColor": "red"
	},
	"wgts": [{
		"type": "label",
		"prps": {},
		"traits": [{
			"trait": "path/to/trait",
			"traitPrps": {
				"trait": "props",
				"go": "here"
			}
		}]
	}]
}
```

The trait and traitPrps without the traits array is just shorthand for defining a traits array with one entry.

When it comes to transpiling components with traits (either on root level or children) the important part is figuring what <Component /> to render and which children to render.

If the component we're transpiling already has a type AND children (wgts_, it's simple. Then we just render that type and set the traits as a prop on the component.

Example:

```json
{
	"type": "containerSimple",
	"prps": {
		"backgroundColor": "red"
	},
	"traits": [{
		"trait": "path/to/trait",
		"traitPrps": {
			"trait": "props",
			"go": "here"
		}
	}],
	"wgts": [{
		"type": "label",
		"prps": {}
	}]
}
```

becomes:

```jsx
import { ExternalComponent } from '@intenda/opus-ui';
import { ContainerSimple } from '@intenda/opus-ui';
import { Label } from '@intenda/opus-ui-components';
import Trait from 'dashboard/path/to/trait';

const Component = ExternalComponent(() => {
	return (
		<ContainerSimple
			prps={{
				backgroundColor: 'red'
			}}
			traits={[{
				trait: Trait,
				traitPrps: {
					trait: 'props',
					go: 'here'
				}
			}]}
		>
			<Label />
		</ContainerSimple>
	);
});

export default Component;
```

When a component doesn't have a type then we need to look its traits. Let's look at this component structure (pseudo-code)

componentWithoutType
	traits
		traitA
			(once we resolve traitA by finding dashboard/path/to/trait.json) we look at its implementation and find:
				type: 'component',
				wgts: [...]

In this case we know the type we can render is <TraitA> which we can import from the transpiled path. We pass all our own prps/container/scope/relId/etc. into it. If there are MORE traits (besides traitA) we also pass those in.

Let's look at another example:

componentWithoutType
	traits
		traitA
			(no type, wgts or anything)
			prps: {} (it does have prps)
		traitB
			traits
				traitX
					type: 'label',
					wgts: [...]

In this case, we need to render <TraitB> and pass traits: [{ traitA, ... }] and also all our own props like prps, id, scope, etc. are passed into it. The reason we choose traitB is because it has traits too and one of its traits has a type. I.e. we need to recursively drill into traits until we find one with a type, but we only render the one that led us there (the top level trait, not the deepest one).
