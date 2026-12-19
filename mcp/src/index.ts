#!/usr/bin/env node
/**
 * MinKYC MCP server - read-only agent access to MinKYC.
 *
 * Deliberately read-only: no tool creates on-chain state, signs transactions,
 * or moves funds. Agents get context, a CLI reference, identity status, and
 * support options.
 *
 * Run:  npm run dev      (tsx, from mcp/)
 *       npm run build && npm start
 * Logs must go to stderr - stdout is the MCP transport.
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { execFile } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)
const ROOT = process.env.MINKYC_ROOT ?? resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')

const SUPPORT = {
  githubSponsors: 'https://github.com/sponsors/GetOutOfThatGarden',
  koFi: 'https://ko-fi.com/niall1916',
  crypto: 'https://github.com/GetOutOfThatGarden/.github/blob/main/CRYPTO.md',
  x402: 'Pay-per-request tip endpoint for agents with a wallet - see templates/x402-tip-worker in the funding kit',
}

const text = (t: string) => ({ content: [{ type: 'text' as const, text: t }] })

const server = new McpServer({ name: 'minkyc', version: '0.1.0' })

server.tool(
  'minkyc_overview',
  'What MinKYC is, how the privacy-preserving ZK flow works, and where the code lives',
  {},
  async () =>
    text(
      [
        'MinKYC - universal privacy-preserving KYC on Solana.',
        '',
        'A user scans their NFC e-passport on-device; a Noir zero-knowledge proof is generated locally',
        '(under ~15s on consumer phones via a WebView-WASM bridge); only a cryptographic commitment and',
        'a proof receipt are stored on Solana. Platforms receive a yes/no proof (e.g. "over 18", "EU resident")',
        'and never see personal documents.',
        '',
        'Components:',
        '- mobile/: React Native identity wallet (scan, prove, audit log)',
        '- cli/: command-line tooling for identity, platform and verification flows',
        '- programs/: Solana program (identity PDAs, proof receipts, replay protection)',
        '- regulator.sh / platform.sh / user.sh: role demos',
        '- website/: MinKYC site and KYC-breach tracker',
        '',
        'Devnet program ID: 9zzT4KdUh7TEtiR8ioTMhDLWDa4c6ymzAjQsYYfvc3h1',
        'Repo: https://github.com/GetOutOfThatGarden/MinKYC',
      ].join('\n'),
    ),
)

server.tool(
  'minkyc_cli_reference',
  'The MinKYC CLI commands and when to use them (all on Solana devnet)',
  {},
  async () =>
    text(
      [
        'MinKYC CLI (from the repo root):',
        '',
        '  npx tsx cli/src/index.ts identity init    - create the identity PDA for the configured wallet',
        '  npx tsx cli/src/index.ts identity status  - read-only: show the identity PDA state',
        '  npx tsx cli/src/index.ts platform request - platform-side KYC request flow',
        '  npx tsx cli/src/index.ts prove            - generate a proof and submit the verification',
        '  npx tsx cli/src/index.ts verify           - alias for prove',
        '',
        'Wrappers: ./user.sh init, ./platform.sh verify --over-18, ./regulator.sh check',
        'Requires a funded devnet wallet and dependencies from the README quick start.',
      ].join('\n'),
    ),
)

server.tool(
  'minkyc_identity_status',
  'Read-only: query the on-chain identity PDA status through the MinKYC CLI',
  {},
  async () => {
    try {
      const { stdout, stderr } = await execFileAsync(
        'npx',
        ['tsx', join(ROOT, 'cli/src/index.ts'), 'identity', 'status'],
        { cwd: ROOT, timeout: 60_000 },
      )
      return text(stdout.trim() || stderr.trim() || 'No output.')
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      return text(
        `identity status failed: ${msg}\n` +
          'Is the repo set up? See the README quick start (dependencies + a devnet wallet).',
      )
    }
  },
)

server.tool(
  'minkyc_support',
  'Ways to support MinKYC financially - GitHub Sponsors, Ko-fi, crypto addresses, x402',
  {},
  async () => text(JSON.stringify(SUPPORT, null, 2)),
)

await server.connect(new StdioServerTransport())
