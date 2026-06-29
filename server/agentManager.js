
import pty from 'node-pty';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class AgentManager {
  constructor(io) {
    this.io = io;
    this.agents = new Map(); // id -> { process, config, history }
    this.baseDir = path.join(process.cwd(), 'data', 'agents');
    
    if (!fs.existsSync(this.baseDir)) {
      fs.mkdirSync(this.baseDir, { recursive: true });
    }
  }

  async createAgent(name, config) {
    const agentId = `agent_${Date.now()}`;
    const agentDir = path.join(this.baseDir, agentId);
    
    if (!fs.existsSync(agentDir)) {
      fs.mkdirSync(agentDir, { recursive: true });
    }

    // Initialize Cline process
    // We launch 'cline' in the agent's directory to isolate context.
    
    const command = process.platform === 'win32' ? 'cline.cmd' : 'cline';
    
    // Sanitize environment variables to prevent exposing sensitive information
    const sanitizedEnv = {
      PATH: process.env.PATH,
      TERM: 'xterm-256color',
      LANG: process.env.LANG || 'en_US.UTF-8',
      HOME: process.env.HOME,
      // Windows specific variables
      SystemRoot: process.env.SystemRoot,
      SystemDrive: process.env.SystemDrive,
      USERNAME: process.env.USERNAME,
      USERPROFILE: process.env.USERPROFILE,
      // Add other necessary but safe variables here
    };

    const ptyProcess = pty.spawn(command, [], {
      name: 'xterm-color',
      cols: 80,
      rows: 30,
      cwd: agentDir,
      env: sanitizedEnv
    });

    ptyProcess.onData((data) => {
      // Stream raw output to frontend via Socket.io
      this.io.emit(`agent:${agentId}:output`, data);
    });

    this.agents.set(agentId, {
      id: agentId,
      name,
      config,
      process: ptyProcess,
      createdAt: Date.now()
    });

    return agentId;
  }

  listAgents() {
    return Array.from(this.agents.values()).map(a => ({
      id: a.id,
      name: a.name,
      status: 'active' 
    }));
  }

  async sendMessage(agentId, message) {
    const agent = this.agents.get(agentId);
    if (!agent) throw new Error('Agent not found');
    
    // Sanitize message: strip all control characters except newline-related ones if needed.
    // However, for a PTY, we usually want to allow only printable characters and a limited set of control characters.
    // In this context, we strip everything below space except \r and \n (though we append \r anyway).
    // Specifically, we must strip \x03 (ETX/Ctrl+C), \x04 (EOT/Ctrl+D), \x1a (SUB/Ctrl+Z), etc.
    const sanitizedMessage = message.replace(/[\x00-\x09\x0b-\x1f\x7f]/g, '');

    // Send input to the PTY process
    agent.process.write(sanitizedMessage + '\r');
  }
}
