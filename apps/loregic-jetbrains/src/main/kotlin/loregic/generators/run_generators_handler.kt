package loregic.generators

import com.intellij.notification.NotificationType
import com.intellij.openapi.actionSystem.AnAction
import com.intellij.openapi.actionSystem.AnActionEvent
import loregic.engineprogress.TaskReport
import loregic.engineprogress.runEngineTask

/**
 * "loregic: Run Generators": writes Markdown from test reports and source documentation. A generator's prepare command is a
 * shell command from the project's settings, so it only runs when the user says so.
 */
class RunGeneratorsHandler : AnAction() {
    override fun actionPerformed(event: AnActionEvent) {
        val project = event.project ?: return
        val root = project.basePath ?: return
        val prepare = askToPrepare(project, "loregic: Run Generators") ?: return
        runEngineTask(project, "Running the generators") { engine, _ ->
            val result = runGenerators(engine, root, prepare = prepare)
            val failed = result.runs.any { it.error != null }

            TaskReport(describeRuns(result), if (failed) NotificationType.WARNING else NotificationType.INFORMATION)
        }
    }
}
