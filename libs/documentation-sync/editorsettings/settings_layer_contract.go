package editorsettings

import (
	"encoding/json"

	"loregic/libs/documentation-sync/workspacesettings"
)

// Layer is the loregic settings of one settings.json: its path, for error messages,
// and each `loregic.*` key with its raw JSON value.
type Layer struct {
	Source string
	Values map[string]json.RawMessage
}

// Result is the configuration the layers add up to.
type Result struct {
	// Configured is false when no layer sets loregic.outputs: the editor's settings hold
	// no configuration.
	Configured bool
	// FirstSync is true while an output still lacks its first-sync answers.
	FirstSync bool
	Settings  workspacesettings.Settings
	// Sources lists the settings files that held loregic keys, least specific first.
	Sources []string
}
