package editorsettings

import (
	"encoding/json"
	"strings"
)

// legacyKeyPrefix is what every setting started with before the rename from LoreMaster (#558).
const legacyKeyPrefix = "loreMaster."

// withLegacyKeys returns the settings with each loreMaster.* key renamed to its loregic.* key,
// unless the file already sets the loregic.* key, which wins. Files written before the rename
// keep working with the command line and every editor.
func withLegacyKeys(all map[string]json.RawMessage) map[string]json.RawMessage {
	out := make(map[string]json.RawMessage, len(all))
	for key, value := range all {
		if !strings.HasPrefix(key, legacyKeyPrefix) {
			out[key] = value
		}
	}
	for key, value := range all {
		if !strings.HasPrefix(key, legacyKeyPrefix) {
			continue
		}
		current := keyPrefix + strings.TrimPrefix(key, legacyKeyPrefix)
		if _, set := out[current]; !set {
			out[current] = value
		}
	}

	return out
}
