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
	}
	},
	"wgts": []
}
```

in which case it's the same as the previous example (it's a shorthand method to define a single trait in the traits array).

# Root level traits
When the root level component (the one directly inside an index.json file that we're transpiling) has traits, we split how we handle it into two cases:

## Root level: Simple
The problem with traits is that it can modify the type/child components when they are not set already. The simplest case is when the root component:
* Already has a type
* Already has wgts, or none of its traits (we need to resolve recursively) have wgts
  * To resolve a trait, we read the file at app.json/dashboard/path/to/trait.json (we have to append the .json because it will not be part of 'trait')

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
	"wgts": []
}
```

becomes:

```jsx
import { ExternalComponent } from '@intenda/opus-ui';
import { ContainerSimple } from '@intenda/opus-ui';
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
		/>
	);
});

export default Component;
```

## Root level: Complex

Now, when a root level component does not have a type, OR one of its traits (after we recursively resolve them) has wgts (children) defined, we do it differently.

Example:

```json
{
	"prps": {
		"backgroundColor": "red"
	},
	"traits": [{
		"trait": "path/to/trait",
		"traitPrps": {
			"trait": "props",
			"go": "here"
		}
	}, {
		"trait": "path/to/otherTrait",
		"traitPrps": {
			"otherTrait": "props",
			"go": "here"
		}
	}],
}
```

And assume that app.json/dashboard/path/to/trait.json looks like this:

```json
{
	"acceptPrps": {},
	"prps": {
		"margin": "auto"
	}
}
```

And assume that app.json/dashboard/path/to/otherTrait.json looks like this:

```json
{
	"acceptPrps": {},
	"type": "containerSimple",
	"prps": {},
	"wgts": [{
		"type": "label",
		"prps": {
			"cpt": "Hi"
		}
	}]
}
```

We need to transpile it like this:

```jsx
import { ExternalComponent } from '@intenda/opus-ui';
import Trait from 'dashboard/path/to/trait';
import OtherTrait from 'dashboard/path/to/otherTrait';

const Component = ExternalComponent(() => {
	return (
		<OtherTrait
			prps={{
				backgroundColor: 'red'
			}}
			traitPrps={{
				otherTrait: 'props',
				go: 'here'
			}}
			traits={[{
				trait: Trait,
				traitPrps: {
					trait: 'props',
					go: 'here'
				}
			}]}
		/>
	);
});

export default Component;
```

Note that the trait that's in control of the type/wgts is now being rendered, and we pass the prps and other traits into it

Let's do a more complex example:

```json
{
	"prps": {
		"backgroundColor": "red"
	},
	"traits": [{
		"trait": "path/to/trait",
		"traitPrps": {
			"trait": "props",
			"go": "here"
		}
	}, {
		"trait": "path/to/complexTrait",
		"traitPrps": {
			"complexTrait": "props",
			"go": "here"
		}
	}],
}
```

And assume that app.json/dashboard/path/to/trait.json looks like this:

```json
{
	"acceptPrps": {},
	"prps": {
		"margin": "auto"
	}
}
```

And assume that app.json/dashboard/path/to/complexTrait.json looks like this:

```json
{
	"acceptPrps": {},
	"prps": {
		"border": "1px solid black"
	},
	"traits": [{
		"trait": "path/to/trait",
		"traitPrps": {
			"trait": "props",
			"go": "here"
		}
	}, {
		"trait": "path/to/complexTrait",
		"traitPrps": {
			"complexTrait": "props",
			"go": "here"
		}
	}]
}
```

We need to transpile it like this:

# Nested level traits
When a nested component (not the one directly inside an index.json file that we're transpiling) has traits, we split how we handle it into two cases:

## Nested level: Simple

Example:

```json
{
	"type": "containerSimple",
	"prps": {
		"backgroundColor": "red"
	},
	"wgts": [{
		"type": "label",
		"traits": [{
			"trait": "path/to/trait",
			"traitPrps": {
				"trait": "props",
				"go": "here"
			}
		}],
		"prps": {
			"color": "black"
		}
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
		>
			<Label
				prps={{
					color: 'black'
				}}
				traits={[{
					trait: Trait,
					traitPrps: {
						trait: 'props',
						go: 'here'
					}
				}]}
			/>
		</ContainerSimple>
	);
});

export default Component;
```