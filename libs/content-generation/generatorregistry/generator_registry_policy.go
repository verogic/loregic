package generatorregistry

import (
	"slices"

	"loregic/libs/content-generation/coveragereporting"
	"loregic/libs/content-generation/csharpdocs"
	"loregic/libs/content-generation/dartdocs"
	"loregic/libs/content-generation/generatedfile"
	"loregic/libs/content-generation/godocs"
	"loregic/libs/content-generation/markdowndocs"
	"loregic/libs/content-generation/notesdocs"
	"loregic/libs/content-generation/openapidocs"
	"loregic/libs/content-generation/pythondocs"
	"loregic/libs/content-generation/storybookdocs"
	"loregic/libs/content-generation/testreporting"
	"loregic/libs/content-generation/tsdocs"
)

// generators maps a configured type to the function that generates it.
var generators = map[string]generatedfile.GenerateFunc{
	"coverage":       coveragereporting.Generate,
	"csharp-docs":    csharpdocs.Generate,
	"dart-docs":      dartdocs.Generate,
	"go-docs":        godocs.Generate,
	"markdown-docs":  markdowndocs.Generate,
	"notes":          notesdocs.Generate,
	"openapi-docs":   openapidocs.Generate,
	"python-docs":    pythondocs.Generate,
	"storybook-docs": storybookdocs.Generate,
	"test-results":   testreporting.Generate,
	"ts-docs":        tsdocs.Generate,
}

// For returns the generator for a configured type.
func For(kind string) (generatedfile.GenerateFunc, bool) {
	generate, found := generators[kind]

	return generate, found
}

// Types are the generator types that exist, sorted.
func Types() []string {
	types := make([]string, 0, len(generators))
	for kind := range generators {
		types = append(types, kind)
	}
	slices.Sort(types)

	return types
}
