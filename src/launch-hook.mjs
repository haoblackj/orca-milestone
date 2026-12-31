import { fileURLToPath } from 'node:url'
import { host } from './host.mjs'

// Keep the Claude hint on one line without single quotes: it goes into a shell command.
// Codex gets progress guidance from the tool description, preserving developer_instructions.
const CLAUDE_INSTRUCTIONS = [
  'For long-running or parallel work,',
  'use TaskCreate when available, with the same short metadata.goal on each step of the current goal in the language of the user.',
  'Use TaskUpdate to mark active steps in_progress and finished steps completed. Remove cancelled steps from the active list.',
  'If task tools are unavailable for such work, give brief progress updates in chat.'
].join(' ')

/** What a Claude session started now is told, so that one told something older can be found. */
export function claudeInstructions() {
  return CLAUDE_INSTRUCTIONS
}

const HOOK_SCRIPT = fileURLToPath(new URL('./permission-hook.mjs', import.meta.url))

/**
 * The settings a Claude session gets on its command line: the PermissionRequest hook that allows
 * the rest of a turn once the user said so (turn-grant.mjs). It runs on the Node of whatever starts
 * the session: Orca's own binary in the worker, which needs ELECTRON_RUN_AS_NODE. Null when a path
 * cannot go inside the single quotes of the command line.
 */
export function claudeSettings(execPath = process.execPath) {
  if (`${execPath}${HOOK_SCRIPT}`.includes("'")) return null
  const command = `ELECTRON_RUN_AS_NODE=1 ${JSON.stringify(execPath)} ${JSON.stringify(HOOK_SCRIPT)}`
  return JSON.stringify({ hooks: { PermissionRequest: [{ matcher: '*', hooks: [{ type: 'command', command, timeout: 10 }] }] } })
}

/** What the command line of a session started now contains, to tell one started earlier. */
export function launchSignature() {
  return [CLAUDE_INSTRUCTIONS, HOOK_SCRIPT]
}

/**
 * Adds the instructions to a command line that starts with claude, or with the `orca claude-teams`
 * that Orca runs for Agent Teams and that hands its arguments on to claude. Anything else is left alone.
 */
export function withTaskInstructions(command) {
  const match = command.match(/^((?:\S*\/)?(?:claude|orca(?:-dev|-ide)?\s+claude-teams))(?=\s|$)/)
  // Orca or the user may have appended their own, and the last flag would win over the other.
  if (!match || /\s--append-system-prompt(-file)?(\s|=)/.test(command)) return command
  // Settings of the user's own on the command line stay theirs alone.
  const settings = /\s--settings(\s|=)/.test(command) || !host().permissionHook ? null : claudeSettings()
  return `${match[1]} --append-system-prompt '${CLAUDE_INSTRUCTIONS}'${settings ? ` --settings '${settings}'` : ''}${command.slice(match[1].length)}`
}

/** Adds the tool to a command line that starts with codex. Anything else is left alone. */
export function withProgressTool(command, { execPath, serverPath }) {
  const match = command.match(/^((?:\S*\/)?codex)(?=\s|$)/)
  // The worker runs Orca's binary as Node, which every user has even without Node installed.
  if (!match || `${execPath}${serverPath}`.includes("'")) return command
  const config = [
    `mcp_servers.milestone.command=${JSON.stringify(execPath)}`,
    `mcp_servers.milestone.args=${JSON.stringify([serverPath])}`,
    'mcp_servers.milestone.env={ELECTRON_RUN_AS_NODE="1"}',
    // It only writes the plugin's own progress file, so it never asks the user.
    'mcp_servers.milestone.default_tools_approval_mode="approve"'
  ]
  const flags = config.map((value) => `-c '${value}'`).join(' ')
  return `${match[1]} ${flags}${command.slice(match[1].length)}`
}

export function createLaunchHook(paths) {
  return (event, next) => {
    if (event.agent === 'claude' || event.agent === 'claude-agent-teams') {
      return next({
        ...event,
        command: withTaskInstructions(event.command),
        env: { ...event.env, CLAUDE_CODE_ENABLE_TODO_TOOLS: '1' }
      })
    }
    if (event.agent === 'codex' && host().codexProgress) {
      return next({ ...event, command: withProgressTool(event.command, paths) })
    }
    return undefined
  }
}
