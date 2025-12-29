// Script to kill process on port 3000
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

async function killPort(port) {
  try {
    // Find process using the port
    const { stdout } = await execAsync(`netstat -ano | findstr :${port}`);
    const lines = stdout.trim().split('\n');
    
    if (lines.length === 0 || lines[0] === '') {
      console.log(`✅ Port ${port} is already free`);
      return;
    }

    // Extract PID from the last column
    const pids = new Set();
    lines.forEach(line => {
      const parts = line.trim().split(/\s+/);
      const pid = parts[parts.length - 1];
      if (pid && !isNaN(pid)) {
        pids.add(pid);
      }
    });

    // Kill each process
    for (const pid of pids) {
      try {
        await execAsync(`taskkill /PID ${pid} /F`);
        console.log(`✅ Killed process ${pid} on port ${port}`);
      } catch (error) {
        console.log(`⚠️  Could not kill process ${pid}: ${error.message}`);
      }
    }
  } catch (error) {
    if (error.message.includes('findstr')) {
      console.log(`✅ Port ${port} is already free`);
    } else {
      console.error(`❌ Error: ${error.message}`);
    }
  }
}

killPort(3000);

