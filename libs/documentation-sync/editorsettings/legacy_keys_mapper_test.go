package editorsettings

import (
	"encoding/json"
	"reflect"
	"testing"
)

func TestWithLegacyKeys(t *testing.T) {
	got := withLegacyKeys(map[string]json.RawMessage{
		"loreMaster.ignore":  json.RawMessage(`["old"]`),
		"loreMaster.outputs": json.RawMessage(`[1]`),
		"loregic.outputs":    json.RawMessage(`[2]`),
		"editor.tabSize":     json.RawMessage(`2`),
	})
	want := map[string]json.RawMessage{
		"loregic.ignore":  json.RawMessage(`["old"]`),
		"loregic.outputs": json.RawMessage(`[2]`),
		"editor.tabSize":  json.RawMessage(`2`),
	}
	if !reflect.DeepEqual(got, want) {
		t.Fatalf("got %s, want %s", got, want)
	}
}
