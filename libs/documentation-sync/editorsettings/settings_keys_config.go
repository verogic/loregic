package editorsettings

import "strings"

// keyPrefix is what every loregic setting starts with in settings.json.
const keyPrefix = "loregic."

// The settings that carry configuration. Everything else under keyPrefix is either an
// editor-only preference (extensionOnlyKeys) or a mistake.
const (
	keyOutputs         = "loregic.outputs"
	keyIgnore          = "loregic.ignore"
	keySkipGitignored  = "loregic.skipGitignored"
	keyGenerators      = "loregic.generators"
	keyConfluenceURL   = "loregic.confluence.baseUrl"
	keyDefaultsPrefix  = "loregic.defaults."
	keyDefaultsDirect  = keyDefaultsPrefix + "direction"
	keyDefaultsMermaid = keyDefaultsPrefix + "mermaidMode"
	keyDefaultsLink    = keyDefaultsPrefix + "linkMode"
	keyDefaultsCollide = keyDefaultsPrefix + "titleCollision"
	keyDefaultsPrefixT = keyDefaultsPrefix + "titlePrefix"
)

var configKeys = map[string]bool{
	keyOutputs: true, keyIgnore: true, keySkipGitignored: true, keyGenerators: true,
	keyConfluenceURL: true, keyDefaultsDirect: true, keyDefaultsMermaid: true,
	keyDefaultsLink: true, keyDefaultsCollide: true, keyDefaultsPrefixT: true,
}

// extensionOnlyKeys are the editor extension's own preferences; they are not part of the
// configuration and are ignored here.
var extensionOnlyKeys = []string{
	"loregic.engine.", "loregic.credentials.", "loregic.pages.", "loregic.export.", "loregic.markdown.", "loregic.preview.", "loregic.diagrams.", "loregic.notes.", "loregic.generateBeforeSync", "loregic.runPrepareSteps", "loregic.watchDebounceSeconds",
}

func isExtensionOnly(key string) bool {
	for _, prefix := range extensionOnlyKeys {
		if strings.HasPrefix(key, prefix) {
			return true
		}
	}

	return false
}
