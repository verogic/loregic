// Command loregic-engine is the sidecar every loregic editor extension spawns.
// It speaks JSON-RPC 2.0 on stdin and stdout (see package rpcprotocol), logs to
// stderr, and exits when the editor closes stdin.
package main

import (
	"context"
	"flag"
	"fmt"
	"io"
	"log/slog"
	"os"
	"os/signal"
	"strings"
	"syscall"

	"loregic/apps/loregic-engine/agentcommands"
	"loregic/apps/loregic-engine/catalogqueries"
	"loregic/apps/loregic-engine/clicommands"
	"loregic/apps/loregic-engine/configcommands"
	"loregic/apps/loregic-engine/credentialcommands"
	"loregic/apps/loregic-engine/credentialvault"
	"loregic/apps/loregic-engine/diagramcommands"
	"loregic/apps/loregic-engine/notescommands"
	"loregic/apps/loregic-engine/editiondetect"
	"loregic/apps/loregic-engine/exportcommands"
	"loregic/apps/loregic-engine/generatorcommands"
	"loregic/apps/loregic-engine/hostbridge"
	"loregic/apps/loregic-engine/mcpserver"
	"loregic/apps/loregic-engine/pagescommands"
	"loregic/apps/loregic-engine/rpcprotocol"
	"loregic/apps/loregic-engine/rpcserver"
	"loregic/apps/loregic-engine/sessionlifecycle"
	"loregic/apps/loregic-engine/settingscommands"
	"loregic/apps/loregic-engine/synccommands"
	"loregic/apps/loregic-engine/movecommands"
	"loregic/apps/loregic-engine/treecommands"
	"loregic/apps/loregic-engine/watchcommands"
)

// version is stamped at build time: -ldflags "-X main.version=<tag>".
var version = "dev"

func main() {
	for name, value := range legacyEnvironment(os.Environ()) {
		_ = os.Setenv(name, value)
	}
	os.Exit(run(context.Background(), os.Args[1:], os.Stdin, os.Stdout, os.Stderr))
}

// legacyVariablePrefix is what the engine's variables started with before the rename from
// LoreMaster (#558).
const legacyVariablePrefix = "LORE_MASTER_"

// legacyEnvironment returns the LOREGIC_* variables to set from their LORE_MASTER_* spelling,
// so pipelines and shells set up before the rename keep working. A LOREGIC_* variable that is
// already set wins.
func legacyEnvironment(environ []string) map[string]string {
	set := map[string]bool{}
	for _, entry := range environ {
		name, _, _ := strings.Cut(entry, "=")
		set[name] = true
	}
	adopted := map[string]string{}
	for _, entry := range environ {
		name, value, _ := strings.Cut(entry, "=")
		if !strings.HasPrefix(name, legacyVariablePrefix) {
			continue
		}
		current := "LOREGIC_" + strings.TrimPrefix(name, legacyVariablePrefix)
		if !set[current] {
			adopted[current] = value
		}
	}

	return adopted
}

func run(ctx context.Context, args []string, stdin io.Reader, stdout io.Writer, stderr io.Writer) int {
	// The editors pass flags or nothing; a word that is not a flag is a command, or a typo that must not
	// start a server waiting on a terminal.
	if len(args) > 0 && !strings.HasPrefix(args[0], "-") {
		return runCommandLine(ctx, args, stdout, stderr)
	}

	flags := flag.NewFlagSet("loregic-engine", flag.ContinueOnError)
	flags.SetOutput(stderr)
	showVersion := flags.Bool("version", false, "print the version and exit")
	mcpMode := flags.Bool("mcp", false, "run as an MCP server over stdio, exposing loregic's documentation rules")
	workspace := flags.String("workspace", "", "the workspace directory the MCP server's workspace-aware tools read (defaults to the process working directory)")
	if err := flags.Parse(args); err != nil {
		return 2
	}
	if *showVersion {
		_, _ = fmt.Fprintln(stdout, version)

		return 0
	}

	logger := slog.New(slog.NewTextHandler(stderr, nil)).With("version", version)

	if *mcpMode {
		workspaceRoot := *workspace
		if workspaceRoot == "" {
			if cwd, err := os.Getwd(); err == nil {
				workspaceRoot = cwd
			}
		}
		if err := mcpserver.Serve(ctx, stdin, stdout, version, workspaceRoot, logger); err != nil {
			logger.Error("mcp server stopped", "error", err.Error())

			return 1
		}

		return 0
	}

	if err := rpcserver.Serve(ctx, stdio{Reader: stdin, Writer: stdout}, engineMethods(logger), logger); err != nil {
		logger.Error("stopped", "error", err.Error())

		return 1
	}

	return 0
}

// engineMethods is every method the editor can call, wired to its slice.
func engineMethods(logger *slog.Logger) rpcserver.Methods {
	sessions := sessionlifecycle.NewStore()
	plans := synccommands.NewPlanStore()
	// Journals live in the user cache, outside any repository; without one nothing is journalled.
	journalCache, _ := os.UserCacheDir()
	// The credential vault is the OS keychain; it is only written to when the user opts in.
	vault := credentialvault.NewOSKeychain()

	return rpcserver.Methods{
		rpcprotocol.MethodPing:              rpcserver.Ping(version),
		rpcprotocol.MethodEditionDetect:     editiondetect.DetectEdition(logger),
		rpcprotocol.MethodSessionOpen:       sessionlifecycle.OpenSession(sessions, sessionlifecycle.Environment{Logger: logger}),
		rpcprotocol.MethodSessionClose:      sessionlifecycle.CloseSession(sessions),
		rpcprotocol.MethodSpaceList:         catalogqueries.ListSpaces(sessions),
		rpcprotocol.MethodPageChildren:      catalogqueries.ListChildren(sessions),
		rpcprotocol.MethodPageSearch:        catalogqueries.SearchPages(sessions),
		rpcprotocol.MethodSyncPlan:          synccommands.PlanSync(sessions, plans),
		rpcprotocol.MethodSyncExecute:       synccommands.ExecuteSync(sessions, plans, hostbridge.DefaultRenderTimeout, journalCache),
		rpcprotocol.MethodSyncJournals:      synccommands.ListJournals(journalCache),
		rpcprotocol.MethodSyncRollback:      synccommands.RollbackSync(sessions, journalCache),
		rpcprotocol.MethodCredentialStore:   credentialcommands.StoreCredential(vault),
		rpcprotocol.MethodCredentialGet:     credentialcommands.GetCredential(vault),
		rpcprotocol.MethodCredentialDelete:  credentialcommands.DeleteCredential(vault),
		rpcprotocol.MethodCredentialList:    credentialcommands.ListCredentials(vault),
		rpcprotocol.MethodSettingsRead:      settingscommands.ReadSettings(),
		rpcprotocol.MethodSettingsSave:      settingscommands.SaveSettings(),
		rpcprotocol.MethodPagesPublish:      pagescommands.PublishPages(),
		rpcprotocol.MethodPagesBuild:        pagescommands.BuildPages(),
		rpcprotocol.MethodPagesCheck:        pagescommands.CheckPages(),
		rpcprotocol.MethodWorkspaceTree:     treecommands.WorkspaceTree(),
		rpcprotocol.MethodGeneratorsRun:     generatorcommands.RunGenerators(),
		rpcprotocol.MethodAgentInstructions: agentcommands.AgentInstructions(),
		rpcprotocol.MethodWatchRoute:        watchcommands.RouteChanges(),
		rpcprotocol.MethodFilesPlanMove:     movecommands.PlanMove(),
		rpcprotocol.MethodExportFormats:     exportcommands.ListFormats(),
		rpcprotocol.MethodExportRun:         exportcommands.RunExport(),
		rpcprotocol.MethodDiagramRender:     diagramcommands.RenderDiagram(),
		rpcprotocol.MethodDiagramCheck:      diagramcommands.CheckDiagram(),
		rpcprotocol.MethodNotesScan:         notescommands.ScanNotes(),
		rpcprotocol.MethodConfigDescribe:    configcommands.DescribeConfig(),
	}
}

// stdio joins stdin and stdout into the stream the server reads and writes. Closing it
// closes neither: the process owns them.
type stdio struct {
	io.Reader
	io.Writer
}

func (stdio) Close() error { return nil }

// runCommandLine runs one of the command-line commands (generate, sync, tree) with the same
// method handlers the editors call, stopping cleanly on Ctrl+C. Nothing is logged to stderr but
// what the command prints itself.
func runCommandLine(ctx context.Context, args []string, stdout io.Writer, stderr io.Writer) int {
	ctx, stop := signal.NotifyContext(ctx, os.Interrupt, syscall.SIGTERM)
	defer stop()

	workingDir, _ := os.Getwd()
	environment := clicommands.Environment{Getenv: os.Getenv, Stdout: stdout, Stderr: stderr, WorkingDir: workingDir, Version: version}

	return clicommands.Run(ctx, args, environment, engineMethods(slog.New(slog.NewTextHandler(io.Discard, nil))))
}
