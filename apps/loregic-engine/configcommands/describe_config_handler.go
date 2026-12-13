package configcommands

import (
	"context"

	"loregic/apps/loregic-engine/rpcserver"
	"loregic/libs/documentation-sync/configcatalog"
)

// DescribeConfig handles config/describe: the catalog of everything that can be configured.
func DescribeConfig() rpcserver.Method {
	return func(context.Context, rpcserver.Call) (any, error) {
		return configcatalog.Describe(), nil
	}
}
